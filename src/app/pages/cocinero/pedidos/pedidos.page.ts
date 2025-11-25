import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonText,
  IonLabel,
  IonFooter,
  IonCheckbox,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DeliveryService } from 'src/app/services/db/delivery';

interface PedidoCocina {
  // el id es "tipo-idReal" para el track; del @for de angular
  id: string;
  tipo: 'mesa' | 'delivery';
  created_at: string;
  completo: boolean;
  productos: any[];
  usuario: { mesa?: number; direccion?: string; token_push?: string };
}

@Component({
  selector: 'app-pedidos-cocina',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonButton,
    IonCheckbox,
    IonFooter,
    IonLabel,
    IonText,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonRefresher,
    CommonModule,
    DatePipe,
    SpinnerComponent,
  ],
})
export class PedidosCocinaPage implements OnInit {
  dbService = inject(DbService);
  uiService = inject(UiService);
  deliveryService = inject(DeliveryService);
  pushNotifications = inject(PushNotificationsService);

  mostrarSpinner = false;
  pedidos: PedidoCocina[] = [];

  constructor() {}

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedidos();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarPedidos();
    event.target.complete();
  }

  async cargarPedidos() {
    const [
      { data: pedidosMesas, error: errorMesas },
      { data: pedidosDelivery, error: errorDelivery },
    ] = await Promise.all([
      this.dbService.traerProductosPedido('cocina'),
      this.deliveryService.traerProductosPedido('cocina'),
    ]);

    if (errorMesas) {
      this.pedidos = [];
      this.uiService.mostrarToast(
        'No se pudieron traer los pedidos de las mesas',
        'error'
      );
    }

    if (errorDelivery) {
      this.pedidos = [];
      this.uiService.mostrarToast(
        'No se pudieron traer los pedidos a domicilio',
        'error'
      );
    }

    this.pedidos = [];
    if (pedidosMesas) {
      for (const pedido of pedidosMesas) {
        // a este punto casi que es mejor usar js vanilla...
        // @ts-ignore
        if (pedido.cocina_listo !== true) {
          this.pedidos.push({
            id: `mesa-${pedido.id}`,
            tipo: 'mesa',
            created_at: pedido.created_at,
            completo: false,
            // @ts-ignore
            productos: pedido.cocina,
            usuario: {
              // @ts-ignore
              mesa: pedido.usuario.mesa,
              // @ts-ignore
              token_push: pedido.usuario.token_push,
            },
          });
        }
      }
    }

    if (pedidosDelivery) {
      for (const pedido of pedidosDelivery as any[]) {
        if (pedido.cocina_listo !== true) {
          this.pedidos.push({
            id: `delivery-${pedido.id}`,
            tipo: 'delivery',
            created_at: pedido.created_at,
            completo: false,
            productos: pedido.cocina,
            usuario: {
              direccion: pedido.direccion.calle,
              token_push: pedido.usuario.token_push,
            },
          });
        }
      }
    }
  }

  handlerCheckbox(pedido: PedidoCocina) {
    const checkboxes = document.querySelectorAll(`#${pedido.id} ion-checkbox`);
    let todosMarcados = true;
    checkboxes.forEach((check) => {
      if ((check as any).checked !== true) {
        todosMarcados = false;
      }
    });

    pedido.completo = todosMarcados;
  }

  async completarPedido(pedido: PedidoCocina) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea completar el pedido?',
      'success'
    );

    if (respuesta !== true) return;

    const [tipo, idReal] = pedido.id.split('-');

    let completarPedido: Function;
    if (tipo === 'mesa') {
      completarPedido = this.dbService.completarPedido.bind(this.dbService);
    } else {
      completarPedido = this.deliveryService.completarPedido.bind(
        this.deliveryService
      );
    }

    this.mostrarSpinner = true;
    const error = await completarPedido('cocina', +idReal);
    this.mostrarSpinner = false;
    if (error) {
      this.uiService.mostrarToast(
        'Ocurrió un error inesperado. No se pudo completar el pedido',
        'error'
      );
      return;
    }
    this.cargarPedidos();
    this.uiService.mostrarToast('Se completó el pedido', 'exito');
    this.enviarNotificaciones(pedido);
  }

  async enviarNotificaciones(pedido: PedidoCocina) {
    const [tipo, idReal] = pedido.id.split('-');

    let consultarEstado: Function;
    if (tipo === 'mesa') {
      consultarEstado = this.dbService.verEstadoPedido.bind(this.dbService);
    } else {
      consultarEstado = this.deliveryService.verEstadoPedido.bind(
        this.deliveryService
      );
    }

    const { data: dataPedido } = await consultarEstado(+idReal);

    if (!dataPedido || !dataPedido.cocina_listo || !dataPedido.bar_listo) {
      return;
    }

    if (tipo === 'mesa') {
      this.enviarNotificacionMozos(pedido);
      if (pedido.usuario.token_push) {
        this.pushNotifications.enviarNotificacion({
          tokenDispositivo: pedido.usuario.token_push,
          titulo: '¡Tu pedido está listo!',
          cuerpo: 'En breve el mozo entregará tu pedido',
          data: { tipo: TipoNotificacion.PedidoCompleto },
        });
      }
    } else {
      this.enviarNotificacionRepartidores(pedido);
    }
  }

  async enviarNotificacionMozos(pedido: PedidoCocina) {
    const { data: tokenMozos } = await this.dbService.buscarTokensMozos();
    if (!tokenMozos) {
      return;
    }

    for (const mozo of tokenMozos) {
      if (mozo.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: 'Pedido completo',
          cuerpo: `El pedido de la mesa ${
            pedido.usuario?.mesa || 'desconocida'
          } está listo para entregar`,
          tokenDispositivo: mozo.token_push,
          data: { tipo: TipoNotificacion.PedidoCompleto },
        });
      }
    }
  }

  async enviarNotificacionRepartidores(pedido: PedidoCocina) {
    const { data: tokensDelivery } =
      await this.deliveryService.buscarTokensRepartidores();
    if (!tokensDelivery) {
      return;
    }

    const mensaje = `Nuevo pedido para entregar: ${
      pedido.usuario?.direccion || 'dirección desconocida'
    }`;

    for (const repartidor of tokensDelivery) {
      if (!repartidor.token_push) continue;

      this.pushNotifications.enviarNotificacion({
        titulo: 'Pedido completo',
        cuerpo: mensaje,
        tokenDispositivo: repartidor.token_push,
        data: { tipo: TipoNotificacion.PedidoCompleto },
      });
    }
  }
}
