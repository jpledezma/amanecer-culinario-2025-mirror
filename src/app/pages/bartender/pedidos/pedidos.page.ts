import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonText,
  IonAccordion,
  IonItem,
  IonLabel,
  IonAccordionGroup,
  IonFooter,
  IonCheckbox,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonListHeader,
  IonSegment,
  IonSegmentButton,
  IonSegmentContent,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { Pedido } from 'src/app/interfaces/pedido';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pedidos-bar',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonButton,
    IonCheckbox,
    IonFooter,
    IonAccordionGroup,
    IonLabel,
    IonItem,
    IonAccordion,
    IonText,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonRefresher,
    CommonModule,
    DatePipe,
    SpinnerComponent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonListHeader,
    IonSegment,
    IonSegmentButton,
    FormsModule,
  ],
})
export class PedidosBarPage implements OnInit {
  PrepararDelivery(_t63: any) {
    throw new Error('Method not implemented.');
  }
  dbService = inject(DbService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  mostrarSpinner = false;
  pedidos: any[] = [];
  pedido: any;
  productosDelivery: any[] = [];
  subtotal: number = 0;
  direccion: any = null;
  idAccordionSeleccionado?: string;
  todosChecksMarcados = signal<boolean>(false);
  pedidosDelivery: any;
  vistaCocina: any;

  constructor() {}

  async ngOnInit() {
    //this.mostrarSpinner = true;
    await this.cargarPedidos();
    await this.cargarPedidosDelivery();
    console.log(this.pedidosDelivery[0]?.productos);
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarPedidos();
    await this.cargarPedidosDelivery();
    event.target.complete();
  }

  eventoAccordion(event: CustomEvent) {
    const tagElemento = (event.target as any).tagName;
    if (tagElemento === 'ION-ACCORDION-GROUP') {
      this.idAccordionSeleccionado = event.detail.value;
    }

    this.comprobarCheckboxes();
  }

  comprobarCheckboxes() {
    if (!this.idAccordionSeleccionado) {
      this.todosChecksMarcados.set(false);
      return;
    }

    const checks = document.querySelectorAll(
      `#${this.idAccordionSeleccionado} ion-checkbox`
    );

    let todosMarcados = true;
    checks.forEach((check) => {
      if ((check as any).checked !== true) {
        todosMarcados = false;
      }
    });

    this.todosChecksMarcados.set(todosMarcados);
  }

  async cargarPedidos() {
    const { data, error } = await this.dbService.traerProductosPedido('bar');
    if (error) {
      this.pedidos = [];
      this.uiService.mostrarToast(
        'Ocurrió un error inesperado. No se pudieron traer los pedidos',
        'error'
      );
      return;
    }
    this.pedidos = data ?? [];
    this.pedidos = this.pedidos.filter(
      (producto) => producto.bar_listo !== true
    );
  }

  async completarPedido(pedido: any) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea completar el pedido?',
      'success'
    );

    if (respuesta !== true) return;

    this.mostrarSpinner = true;
    const error = await this.dbService.completarPedido('bar', pedido.id);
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
    this.enviarNotificacion(pedido);
  }

  async enviarNotificacion(pedido: any) {
    const { data: dataPedido, error } = await this.dbService.verEstadoPedido(
      pedido.id
    );

    if (!dataPedido || !dataPedido.cocina_listo || !dataPedido.bar_listo) {
      return;
    }

    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: pedido.usuario.token_push,
      titulo: '¡Tu pedido está listo!',
      cuerpo: 'En breve el mozo entregará tu pedido',
      data: { tipo: TipoNotificacion.PedidoCompleto },
    });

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

  async cargarPedidosDelivery() {
    const { data, error } = await this.dbService.traerPedidosPorTipoDelivery(1);

    if (error) {
      console.error('Error al cargar pedidos:', error);
      return;
    }

    if (data && data.length > 0) {
      // Procesamos cada pedido para asegurar productos y subtotal
      this.pedidosDelivery = data.map((pedido) => {
        let productos: any[] = [];
        if (pedido.productos) {
          if (Array.isArray(pedido.productos)) {
            productos = pedido.productos;
          } else {
            productos = Object.values(pedido.productos).flat();
          }
        }
        //console.log(this.pedidosDelivery.productos);
        return {
          ...pedido,
          productos,
          subtotal: pedido.subtotal ?? 0,
          direccion: pedido.direccion ?? {},
        };
      });
    } else {
      this.pedidosDelivery = [];
    }
  }

  async aprobarPedidoDelivery(pedido: Pedido) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea aprobar el pedido?',
      'success'
    );

    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.dbService.AprobacionPedidoDeliveryBarTender(
      pedido.id,
      true
    );

    if (error) {
      this.uiService.mostrarToast(
        'No se pudo rechazar el pedido. Ocurrió un error inesperado',
        'error'
      );
      this.mostrarSpinner = false;
      return;
    }

    this.uiService.mostrarToast('Se aprobó el pedido', 'exito', 2000);
    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: pedido.usuario?.token_push || '',
      titulo: 'Pedido aprobado',
      cuerpo:
        'Tu pedido fue aprobado. Te avisaremos cuando se encuentre listo.',
    });
    //this.enviarNotificacionesBar(pedido);
    //this.enviarNotificacionesCocina(pedido);
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  async rechazarPedidoDelivery(pedido: Pedido) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea rechazar el pedido?',
      'danger'
    );

    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.dbService.AprobacionPedidoDeliveryBarTender(
      pedido.id,
      false
    );
    if (error) {
      this.uiService.mostrarToast(
        'No se pudo rechazar el pedido. Ocurrió un error inesperado',
        'error'
      );
      this.mostrarSpinner = false;
      return;
    }

    this.uiService.mostrarToast('Se rechazó el pedido', 'info', 2000);
    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: pedido.usuario?.token_push || '',
      titulo: 'Pedido rechazado',
      cuerpo:
        'Tu pedido fue rechazado. Puedes modificarlo y enviarlo nuevamente.',
    });
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }
}
