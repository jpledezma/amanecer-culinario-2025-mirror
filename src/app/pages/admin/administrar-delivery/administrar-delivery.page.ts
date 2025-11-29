import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonText,
  IonLabel,
  IonList,
  IonListHeader,
  IonItem,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonFooter,
} from '@ionic/angular/standalone';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { HttpClient } from '@angular/common/http';
import { PedidoDelivery } from 'src/app/interfaces/pedido-delivery';
import { DeliveryService } from 'src/app/services/db/delivery';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-administrar-delivery',
  templateUrl: './administrar-delivery.page.html',
  styleUrls: ['./administrar-delivery.page.scss'],
  standalone: true,
  imports: [
    IonFooter,
    CommonModule,
    IonContent,
    IonButton,
    IonItem,
    IonListHeader,
    IonList,
    IonLabel,
    IonText,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonRefresher,
    IonRefresherContent,
    SpinnerComponent,
  ],
})
export class AdministrarDeliveryPage implements OnInit {
  private delivery = inject(DeliveryService);
  private db = inject(DbService);
  private ui = inject(UiService);
  private pushNotifications = inject(PushNotificationsService);

  pedidosDelivery: PedidoDelivery[] = [];
  bebidas: any[] = [];
  platos: any[] = [];
  mostrarSpinner = false;

  constructor() {}

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarPedidosDelivery();
    event.target.complete();
  }

  async cargarPedidosDelivery() {
    const { data, error } = await this.delivery.traerPedidosPendientes();
    this.platos = await this.db.obtenerPlatos();
    this.bebidas = await this.db.obtenerBebidas();
    if (error || !data) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.pedidosDelivery = data;
  }

  async rechazarPedido(pedido: PedidoDelivery) {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea rechazar el pedido?',
      'danger'
    );
    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const errorDb = await this.delivery.rechazarPedido(pedido.id);

    if (errorDb) {
      this.ui.mostrarToast('No se pudo rechazar el pedido', 'error');
      this.mostrarSpinner = false;
      return;
    }

    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: pedido.usuario.token_push || '',
      titulo: 'Pedido rechazado',
      cuerpo: 'Tu pedido a domicilio fue rechazado',
    });

    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  async aprobarPedido(pedido: PedidoDelivery) {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea aprobar el pedido?',
      'success'
    );
    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const errorDb = await this.delivery.aprobarPedido(pedido.id, pedido.tiempo);

    if (errorDb) {
      this.ui.mostrarToast('No se pudo aprobar el pedido', 'error');
      this.mostrarSpinner = false;
      return;
    }

    this.enviarNotificacionesEmpleados(pedido);
    this.enviarNotificacionCliente(pedido);

    this.ui.mostrarToast('Se aprobó el pedido', 'exito');
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  calcularTiempoElaboración(pedido: PedidoDelivery) {
    let tiempoMaximo = 0;
    const bebidasPedido = pedido.productos.bar;
    const platosPedido = pedido.productos.cocina;
    for (const bebidaPedido of bebidasPedido) {
      const datosBebida = this.bebidas.find(
        (bebida) => bebida.id === bebidaPedido.id
      );
      if (datosBebida && datosBebida?.tiempo_elaboracion > tiempoMaximo) {
        tiempoMaximo = datosBebida.tiempo_elaboracion;
      }
    }

    for (const platoPedido of platosPedido) {
      const datosPlato = this.platos.find(
        (plato) => plato.id === platoPedido.id
      );
      if (datosPlato && datosPlato?.tiempo_elaboracion > tiempoMaximo) {
        tiempoMaximo = datosPlato.tiempo_elaboracion;
      }
    }

    return tiempoMaximo;
  }

  async enviarNotificacionCliente(pedido: PedidoDelivery) {
    if (!pedido.usuario.token_push) {
      return;
    }
    const tiempoElaboracion = this.calcularTiempoElaboración(pedido);

    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: pedido.usuario.token_push,
      titulo: 'Pedido aprobado',
      cuerpo: `Tu pedido a domicilio fue aprobado. Llegará en aproximadamente ${
        pedido.tiempo + tiempoElaboracion
      } minutos`,
    });
  }

  async enviarNotificacionesEmpleados(pedido: PedidoDelivery) {
    const { data: dataCocina } = await this.db.buscarTokensBartenders();
    const { data: dataBar } = await this.db.buscarTokensCocineros();

    const cocineros = dataCocina || [];
    const bartenders = dataBar || [];
    const empleados = cocineros.concat(bartenders);

    for (const empleado of empleados) {
      if (empleado.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: 'Nuevo pedido a domicilio',
          cuerpo: `Se aprobó un nuevo pedido a domicilio, dirección: ${
            pedido.direccion.calle || 'desconocida'
          }`,
          tokenDispositivo: empleado.token_push,
          data: { tipo: TipoNotificacion.MozoConfirmaPedido },
        });
      }
    }
  }
}
