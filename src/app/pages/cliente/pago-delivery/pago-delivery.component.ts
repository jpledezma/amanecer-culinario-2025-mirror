import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButton,
  IonFooter,
  IonFab,
  IonFabButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { qrCode } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { UiService } from 'src/app/services/ui';
import { Pedido } from 'src/app/interfaces/pedido';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import {
  ClienteStateService,
  EstadoCliente,
} from 'src/app/services/cliente-state';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { ScanService } from 'src/app/services/scan';

interface Producto {
  nombre: string;
  precio: number;
  cantidad: number;
}
interface Plato {
  nombre: string;
  precio: number;
}
interface Bebida {
  nombre: string;
  precio: number;
}

@Component({
  selector: 'app-pago-delivery',
  imports: [
    IonIcon,
    IonFabButton,
    IonFab,
    IonFooter,
    CommonModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonButton,
    SpinnerComponent,
  ],
  templateUrl: './pago-delivery.component.html',
  styleUrls: ['./pago-delivery.component.scss'],
})
export class PagoDeliveryComponent implements OnInit {
  db = inject(DbService);
  auth = inject(AuthService);
  router = inject(Router);
  ui = inject(UiService);
  clientState = inject(ClienteStateService);
  pushNotifications = inject(PushNotificationsService);
  scan = inject(ScanService);

  estadoCliente: EstadoCliente = 'cuenta-pedida';
  pedido?: Pedido;
  productosPedido: Producto[] = [];
  propinaSeleccionada?: number;
  mostrarSpinner = false;
  pedidosDelivery: any;

  Platos: Plato[] = [
    { nombre: 'Bife de chorizo', precio: 20000 },
    { nombre: 'Milanesa', precio: 12000 },
    { nombre: 'Fideos', precio: 10000 },
  ];

  Bebidas: Bebida[] = [
    { nombre: 'Coca Cola', precio: 3000 },
    { nombre: 'Sprite', precio: 3000 },
    { nombre: 'Fanta', precio: 3000 },
  ];

  constructor() {
    addIcons({ qrCode });
    this.estadoCliente = this.clientState.leerEstado();
  }

  get Total() {
    // Si aún no cargó nada
    if (!this.pedidosDelivery || this.pedidosDelivery.length === 0) {
      return 0;
    }

    const pedido = this.pedidosDelivery[0];
    const subtotal = pedido.subtotal || 0;

    // descuento %
    const descuentoPct = pedido.descuento || 0;
    const descuento = subtotal * (descuentoPct / 100);

    // propina %
    const propinaPct = this.propinaSeleccionada || 0;
    const propina = subtotal * (propinaPct / 100);

    const total = subtotal - descuento + propina;

    return Math.round(total);
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedidosDelivery();
    this.mostrarSpinner = false;
    console.log(this.pedidosDelivery);
  }

  async cargarPedidosDelivery() {
    const { data, error } = await this.db.traerPedidosPorUsuario(
      (await this.auth.supabase.auth.getUser()).data.user?.id || ''
    );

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

  async escanearPropina() {
    const lecturaQR = await this.scan.escanearQR();
    if (!lecturaQR) {
      return;
    }

    const valores = ['0%', '5%', '10%', '15%', '20%'];
    if (!valores.includes(lecturaQR)) {
      this.ui.mostrarToast('QR inválido', 'error');
      return;
    }

    const propina = lecturaQR.replace('%', '');
    this.propinaSeleccionada = Number(propina);
  }

  async pagar() {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea pagar la cuenta?'
    );
    if (respuesta !== true) {
      return;
    }
    this.mostrarSpinner = true;
    const error = await this.db.actualizarPedidoDeliveryPago(
      this.pedidosDelivery[0].id || 0,
      true,
      this.propinaSeleccionada
    );
    this.mostrarSpinner = false;
    if (error) {
      this.ui.mostrarToast(
        'No se pudo pagar la cuenta. Ocurrió un error inesperado',
        'error'
      );
      return;
    }

    this.enviarNotificaciones();
    this.ui.mostrarToast(
      'Se pagó la cuenta. En espera de confirmación del mozo',
      'exito'
    );
    this.clientState.setEstado('cuenta-pagada');
    this.estadoCliente = 'cuenta-pagada';
  }

  async enviarNotificaciones() {
    const [
      { data: delivery, error: errorDelivery },
      { data: supervisores, error: errorSupervisores },
    ] = await Promise.all([
      this.db.buscarTokensDeliverys(),
      this.db.buscarTokensSupervisores(),
    ]);
    if (errorDelivery || errorSupervisores || !delivery || !supervisores) {
      return;
    }

    for (const mozo of delivery) {
      if (!mozo.token_push) {
        continue;
      }
      const cliente = this.auth.userDB();
      this.pushNotifications.enviarNotificacion({
        titulo: `Pago realizado - Mesa ${cliente?.mesa || 'desconocida'}`,
        cuerpo: `El cliente ${cliente?.nombre} ${cliente?.apellido} realizó el pago de su pedido: ${this.Total}`,
        tokenDispositivo: mozo.token_push,
        data: { tipo: TipoNotificacion.ClientePagaCuenta },
      });
    }

    for (const supervisor of supervisores) {
      if (!supervisor.token_push) {
        continue;
      }
      const cliente = this.auth.userDB();
      this.pushNotifications.enviarNotificacion({
        titulo: `Pago realizado - Mesa ${cliente?.mesa || 'desconocida'}`,
        cuerpo: `El cliente ${cliente?.nombre} ${cliente?.apellido} realizó el pago de su pedido: ${this.Total}`,
        tokenDispositivo: supervisor.token_push,
        data: { tipo: TipoNotificacion.ClientePagaCuenta },
      });
    }
  }

  getPrecio(nombre: string): number {
    // Buscar en platos
    const plato = this.Platos.find((p) => p.nombre === nombre);
    if (plato) return plato.precio;

    // Buscar en bebidas
    const bebida = this.Bebidas.find((b) => b.nombre === nombre);
    if (bebida) return bebida.precio;

    return 0;
  }
}
