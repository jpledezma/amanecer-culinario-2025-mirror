import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonFooter,
  IonRefresherContent,
  IonRefresher,
  RefresherCustomEvent,
  IonButton,
  IonText,
  IonAccordionGroup,
  IonAccordion,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonSegment,
  IonSegmentButton,
  IonSegmentView,
  IonSegmentContent,
  IonToolbar,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonCardSubtitle,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmark, close } from 'ionicons/icons';
import { Router } from '@angular/router';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { Pedido } from 'src/app/interfaces/pedido';
import { Delivery } from 'src/app/interfaces/pedidoDelivery';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { EmailService } from 'src/app/services/email';
import { crearFacturaPDF } from 'src/app/utils/factura';
import { StorageService } from 'src/app/services/storage';
import { DatosFactura } from 'src/app/interfaces/datos-factura';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonToolbar,
    IonSegment,
    IonSegmentButton,
    IonListHeader,
    IonList,
    IonLabel,
    IonItem,
    IonAccordion,
    IonAccordionGroup,
    IonText,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    CommonModule,
    IonContent,
    IonSegmentView,
    IonSegmentContent,
    IonHeader,
    IonFooter,
    SpinnerComponent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonCardSubtitle,
  ],
})
export class PedidosMozoPage implements OnInit {
  uiService = inject(UiService);
  dbService = inject(DbService);
  pushNotifications = inject(PushNotificationsService);
  router = inject(Router);
  emailService = inject(EmailService);
  storageService = inject(StorageService);

  pedido: any;
  productos: any[] = [];
  subtotal: number = 0;
  direccion: any = null;

  mostrarSpinner = false;

  pedidos = signal<Pedido[]>([]);
  pedidosDelivery: any[] = [];
  pedidosSinAprobar = computed(() => this.filtrarPedidosSinAprobacion());
  pedidosSinEntregar = computed(() => this.filtrarPedidosNoEntregados());
  pedidosParaConfirmarPago = computed(() => this.filtrarPedidosPagos());

  constructor() {
    addIcons({ checkmark, close });
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.traerPedidos();
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.traerPedidos();
    event.target.complete();
  }

  async traerPedidos() {
    const { data, error } = await this.dbService.traerPedidos();
    if (error || data === null) {
      this.uiService.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.pedidos.set(data);
  }

  filtrarPedidosSinAprobacion() {
    return this.pedidos().filter((pedido) => pedido.aprobacion_mozo === null);
  }

  filtrarPedidosNoEntregados() {
    return this.pedidos().filter(
      (pedido) => pedido.aprobacion_mozo === true && pedido.entregado === false
    );
  }

  filtrarPedidosPagos() {
    return this.pedidos().filter(
      (pedido) => pedido.pago === true && pedido.pago_confirmacion === false
    );
  }

  async rechazarPedido(pedido: Pedido) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea rechazar el pedido?',
      'danger'
    );

    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.dbService.actualizarAprobacionPedido(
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
    await this.traerPedidos();
    this.mostrarSpinner = false;
  }

  async aprobarPedido(pedido: Pedido) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea aprobar el pedido?',
      'success'
    );

    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.dbService.actualizarAprobacionPedido(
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
    this.enviarNotificacionesBar(pedido);
    this.enviarNotificacionesCocina(pedido);
    await this.traerPedidos();
    this.mostrarSpinner = false;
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
    const error = await this.dbService.AprobacionPedidoDeliveryMozo(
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
    this.enviarNotificacionesBar(pedido);
    this.enviarNotificacionesCocina(pedido);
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
    const error = await this.dbService.AprobacionPedidoDeliveryMozo(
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

  async confirmarPago(pedido: Pedido) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea confirmar el pago del pedido?',
      'success'
    );

    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;

    const { url, error: errorFactura } = await this.generarFactura(pedido);

    if (errorFactura || !url) {
      this.uiService.mostrarToast('No se pudo generar la factura.', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { errorUsuario, errorMesa, errorPedido } =
      await this.dbService.confirmarPagoMozo(pedido);

    if (errorMesa || errorUsuario || errorPedido) {
      this.uiService.mostrarToast(
        'No se pudo confirmar el pago. Ocurrió un error inesperado',
        'error'
      );
      this.mostrarSpinner = false;
      return;
    }

    const total =
      pedido.subtotal +
      (pedido.propina * pedido.subtotal) / 100 -
      (pedido.descuento * pedido.subtotal) / 100;

    if (pedido.usuario?.email) {
      this.emailService.enviarEmailFactura(pedido.usuario, url, total);
    }

    this.enviarNotificacionCliente(pedido, url);
    this.enviarNotificacionesSupervisores(pedido, total);
    this.uiService.mostrarToast('Se aprobó el pago', 'exito');
    await this.traerPedidos();
    this.mostrarSpinner = false;
  }

  calcularMinutosTranscurridos(pedido: Pedido): number {
    const fechaPedido = new Date(pedido.created_at);
    const timestampHoraActual = Date.now();
    const diferencia_ms = timestampHoraActual - fechaPedido.getTime();
    return Math.trunc(diferencia_ms / 1000 / 60);
  }

  async enviarNotificacionesSupervisores(pedido: Pedido, total: number) {
    const { data, error } = await this.dbService.buscarTokensSupervisores();
    if (error || !data) {
      return;
    }

    let mensaje = `Cliente: ${pedido.usuario?.nombre} ${pedido.usuario?.apellido}\n`;
    mensaje += `Mesa: ${pedido.usuario?.mesa}\n`;
    mensaje += `Importe: $${total}\n`;

    for (const supervisor of data) {
      if (supervisor.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: 'Un pago fue confirmado',
          cuerpo: mensaje,
          tokenDispositivo: supervisor.token_push,
          data: { tipo: TipoNotificacion.MozoConfirmaPago },
        });
      }
    }
  }

  async enviarNotificacionesCocina(pedido: Pedido) {
    const { data, error } = await this.dbService.buscarTokensCocineros();
    if (!data || error) {
      return;
    }

    for (const cocinero of data) {
      if (cocinero.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: 'Nuevo pedido',
          cuerpo: `Se aprobó un nuevo pedido, mesa ${
            pedido.usuario?.mesa || 'desconocida'
          }`,
          tokenDispositivo: cocinero.token_push,
          data: { tipo: TipoNotificacion.MozoConfirmaPedido },
        });
      }
    }
  }

  async enviarNotificacionesBar(pedido: Pedido) {
    const { data, error } = await this.dbService.buscarTokensBartenders();
    if (!data || error) {
      return;
    }

    for (const bartender of data) {
      if (bartender.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: 'Nuevo pedido',
          cuerpo: `Se aprobó un nuevo pedido, mesa ${
            pedido.usuario?.mesa || 'desconocida'
          }`,
          tokenDispositivo: bartender.token_push,
          data: { tipo: TipoNotificacion.MozoConfirmaPedido },
        });
      }
    }
  }

  async enviarNotificacionCliente(pedido: Pedido, urlFactura: string) {
    const tokenDispositivo = pedido.usuario?.token_push;
    if (!tokenDispositivo) {
      return;
    }

    const titulo = 'Pago confirmado';
    const data: any = { tipo: TipoNotificacion.MozoConfirmaPago };
    let cuerpo: string;
    if (pedido.usuario?.perfil === 'cliente_anonimo') {
      data.url = urlFactura;
      cuerpo = 'Toca esta notificación para ver la factura de tu pedido';
    } else {
      cuerpo = 'Te enviamos un correo electrónico con la factura de tu pedido';
    }

    const notificacion = { titulo, cuerpo, data, tokenDispositivo };
    this.pushNotifications.enviarNotificacion(notificacion);
  }

  async generarFactura(pedido: Pedido) {
    const datos = await this.filtrarDatosPedido(pedido);
    const pdf = await crearFacturaPDF(datos);

    const { error, url } = await this.storageService.guardarPDF(
      pdf,
      `factura_pedido-${pedido.id}.pdf`,
      'facturas'
    );

    return { error, url };
  }

  async filtrarDatosPedido(pedido: Pedido): Promise<DatosFactura> {
    const bebidas = await this.dbService.obtenerBebidas();
    const platos = await this.dbService.obtenerPlatos();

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

  async cargarPedidosDelivery() {
    const { data, error } = await this.dbService.traerPedidosPorTipoDelivery(3);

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
}
