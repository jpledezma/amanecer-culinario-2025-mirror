import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonFooter,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonList,
  IonListHeader,
  IonItem,
  IonButton,
  IonText,
  IonSegmentContent,
  IonSegmentView,
  RefresherCustomEvent,
  IonModal,
  IonTitle,
} from '@ionic/angular/standalone';
import { PedidoDelivery } from 'src/app/interfaces/pedido-delivery';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { UiService } from 'src/app/services/ui';
import { DbService } from 'src/app/services/db';
import { DeliveryService } from 'src/app/services/db/delivery';
import { DatosFactura } from 'src/app/interfaces/datos-factura';
import { StorageService } from 'src/app/services/storage';
import { crearFacturaPDF } from 'src/app/utils/factura';
import { EmailService } from 'src/app/services/email';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { VerMapaComponent } from 'src/app/components/ver-mapa/ver-mapa.component';

@Component({
  selector: 'app-pedido',
  templateUrl: './pedido.component.html',
  styleUrls: ['./pedido.component.scss'],
  imports: [
    IonTitle,
    IonModal,
    IonText,
    IonButton,
    IonItem,
    IonListHeader,
    IonList,
    IonRefresherContent,
    IonRefresher,
    IonLabel,
    IonSegmentButton,
    CommonModule,
    SpinnerComponent,
    IonContent,
    IonHeader,
    IonToolbar,
    IonFooter,
    IonSegment,
    IonSegmentContent,
    IonSegmentView,
    VerMapaComponent,
  ],
})
export class PedidoComponent implements OnInit {
  private delivery = inject(DeliveryService);
  private ui = inject(UiService);
  private db = inject(DbService);
  private pushNotifications = inject(PushNotificationsService);
  private storageService = inject(StorageService);
  private emailService = inject(EmailService);
  comunicacionComponentes = inject(ComunicacionComponentesService);

  pedidos = signal<PedidoDelivery[]>([]);
  pedidosParaRetirar = computed(() =>
    this.pedidos().filter(
      (p) => p.bar_listo && p.cocina_listo && !p.delivery_listo
    )
  );
  pedidosEnPosesion = computed(() =>
    this.pedidos().filter((p) => p.delivery_listo && !p.entregado)
  );
  pedidosParaConfirmarPago = computed(() =>
    this.pedidos().filter((p) => p.pago && !p.pago_confirmacion)
  );

  latitudPedido = 0;
  longitudPedido = 0;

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

  mostrarMapa(pedido: PedidoDelivery) {
    this.latitudPedido = pedido.direccion.latitud;
    this.longitudPedido = pedido.direccion.longitud;
    this.comunicacionComponentes.setModalVerMapaAbierto(true);
  }

  cerrarMapa() {
    this.comunicacionComponentes.setModalVerMapaAbierto(false);
    this.latitudPedido = 0;
    this.longitudPedido = 0;
  }

  async cargarPedidosDelivery() {
    const { data, error } = await this.delivery.traerPedidosParaEntregar();
    if (error || !data) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.pedidos.set(data);
  }

  async retirarPedido(pedido: PedidoDelivery) {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea retirar el pedido?',
      'success'
    );
    if (!respuesta) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.delivery.retirarPedido(pedido.id);
    if (error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      this.mostrarSpinner = false;
      return;
    }

    this.enviarNotificacionCliente(pedido, 'retirar');
    this.ui.mostrarToast('Pedido retirado', 'exito');
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  async entregarPedido(pedido: PedidoDelivery) {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea entregar el pedido?',
      'success'
    );
    if (!respuesta) {
      return;
    }

    this.enviarNotificacionCliente(pedido, 'entregar');
    this.ui.mostrarToast('Notificación enviada');
    const pedidosFiltrados = this.pedidos().filter((p) => p.id !== pedido.id);
    this.pedidos.set(pedidosFiltrados);
  }

  async confirmarPago(pedido: PedidoDelivery) {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea confirmar el pago del pedido?',
      'success'
    );
    if (!respuesta) {
      return;
    }

    this.mostrarSpinner = true;

    const { url, error: errorFactura } = await this.generarFactura(pedido);

    if (errorFactura || !url) {
      this.ui.mostrarToast('No se pudo generar la factura.', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const error = await this.delivery.confirmarPago(pedido.id);
    if (error) {
      this.ui.mostrarToast('No se pudo confirmar el pago', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const total =
      pedido.subtotal +
      (pedido.subtotal * pedido.propina) / 100 -
      (pedido.subtotal * pedido.descuento) / 100;

    this.emailService.enviarEmailFactura(pedido.usuario, url, total);
    this.enviarNotificacionCliente(pedido, 'confirmar-pago');
    this.enviarNotificacionesSupervisores(pedido, total);
    this.ui.mostrarToast('Pago confirmado exitosamente', 'exito');
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  enviarNotificacionCliente(
    pedido: PedidoDelivery,
    accion: 'retirar' | 'entregar' | 'confirmar-pago'
  ) {
    const tokenDispositivo = pedido.usuario?.token_push;
    if (!tokenDispositivo) {
      return;
    }

    let titulo;
    let cuerpo;
    if (accion === 'retirar') {
      titulo = '¡Pedido en camino!';
      cuerpo =
        'El repartidor ya tiene tu pedido. En breve llegará a tu domicilio';
    } else if (accion === 'entregar') {
      titulo = 'Pedido entregado';
      cuerpo =
        'El repartidor entregó tu pedido. Por favor, confirma la entrega';
    } else {
      titulo = 'Pago confirmado';
      cuerpo = 'Te enviamos un correo electrónico con la factura de tu pedido';
    }

    const data: any = { tipo: TipoNotificacion.MozoConfirmaPago };
    const notificacion = { titulo, cuerpo, data, tokenDispositivo };
    this.pushNotifications.enviarNotificacion(notificacion);
  }

  async enviarNotificacionesSupervisores(
    pedido: PedidoDelivery,
    total: number
  ) {
    const { data, error } = await this.db.buscarTokensSupervisores();
    if (error || !data) {
      return;
    }

    let mensaje = `Cliente: ${pedido.usuario?.nombre} ${pedido.usuario?.apellido}\n`;
    mensaje += `Dirección: ${pedido.direccion.calle}\n`;
    mensaje += `Importe: $${total}\n`;

    for (const supervisor of data) {
      if (!supervisor.token_push) {
        continue;
      }
      this.pushNotifications.enviarNotificacion({
        titulo: 'Un pago fue confirmado',
        cuerpo: mensaje,
        tokenDispositivo: supervisor.token_push,
        data: { tipo: TipoNotificacion.MozoConfirmaPago },
      });
    }
  }

  async generarFactura(pedido: PedidoDelivery) {
    const datos = await this.filtrarDatosPedido(pedido);
    const pdf = await crearFacturaPDF(datos);

    const { error, url } = await this.storageService.guardarPDF(
      pdf,
      `factura_pedido_delivery-${pedido.id}.pdf`,
      'facturas'
    );

    return { error, url };
  }

  async filtrarDatosPedido(pedido: PedidoDelivery): Promise<DatosFactura> {
    const bebidas = await this.db.obtenerBebidas();
    const platos = await this.db.obtenerPlatos();

    const platosPedido = pedido.productos.cocina.map((plato) => {
      const precio = platos.find((p) => p.id === plato.id)?.precio;
      return {
        nombre: plato.nombre,
        cantidad: plato.cantidad,
        precio: precio || 0,
      };
    });
    const bebidasPedido = pedido.productos.bar.map((bebida) => {
      const precio = bebidas.find((b) => b.id === bebida.id)?.precio;
      return {
        nombre: bebida.nombre,
        cantidad: bebida.cantidad,
        precio: precio || 0,
      };
    });

    const idPedido = pedido.id;
    const descuento = (pedido.subtotal * pedido.descuento) / 100;
    const propina = (pedido.subtotal * pedido.propina) / 100;
    const total = pedido.subtotal + propina - descuento;
    const productos = bebidasPedido.concat(platosPedido);
    const cliente = {
      nombre: `${pedido.usuario?.nombre} ${pedido.usuario?.apellido}`,
      dni: pedido.usuario?.dni,
    };

    return {
      idPedido,
      descuento,
      propina,
      total,
      productos,
      cliente,
    };
  }
}
