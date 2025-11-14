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
  IonTitle,
  IonBadge,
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
  selector: 'app-pago',
  templateUrl: './pago.component.html',
  styleUrls: ['./pago.component.scss'],
  imports: [
    IonToolbar,
    IonListHeader,
    IonList,
    IonLabel,
    IonItem,
    IonText,
    IonButton,
    CommonModule,
    IonContent,
    IonSegmentContent,
    IonHeader,
    IonTitle,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonBadge,
  ],
})
export class ConfirmacionPagoPage implements OnInit {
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
  pedidosParaConfirmarPago = computed(() => this.filtrarPedidosPagos());

  constructor() {
    addIcons({ checkmark, close });
  }

  async ngOnInit() {
    this.mostrarSpinner = true;

    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarPedidosDelivery();
    event.target.complete();
  }

  filtrarPedidosPagos() {
    return this.pedidos().filter(
      (pedido) => pedido.pago === true && pedido.pago_confirmacion === false
    );
  }

  async ConfirmarPagoDelivery(pedido: Pedido) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea confirmar el pago del pedido?',
      'success'
    );

    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;

    //const { url, error: errorFactura } = await this.generarFactura(pedido);

    /* if (errorFactura || !url) {
      this.uiService.mostrarToast('No se pudo generar la factura.', 'error');
      this.mostrarSpinner = false;
      return;
    }*/
    const { error, data } = await this.dbService.confirmarPagoPedidoDelivery(
      pedido.id
    );

    /*const total =
      pedido.subtotal +
      (pedido.propina * pedido.subtotal) / 100 -
      (pedido.descuento * pedido.subtotal) / 100;*/

    //this.enviarNotificacionCliente(pedido, url);
    //this.enviarNotificacionesSupervisores(pedido, total);
    this.uiService.mostrarToast('Se aprobó el pago', 'exito');
    await this.cargarPedidosDelivery();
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
      //const precio = platos.find((p) => p.id === plato.id)?.precio;
      return {
        nombre: plato.nombre,
        cantidad: plato.cantidad,
        precio: 0,
      };
    });
    const bebidasPedido = pedido.productos.bar.map((bebida) => {
      //const precio = bebidas.find((b) => b.id === bebida.id)?.precio;
      return {
        nombre: bebida.nombre,
        cantidad: bebida.cantidad,
        precio: 0,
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
    const { data, error } =
      await this.dbService.traerPedidosPendientesDeConfirmacionPago();

    if (error) {
      console.error('Error al cargar pedidos:', error);
      return;
    }
    console.log('data', data);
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
