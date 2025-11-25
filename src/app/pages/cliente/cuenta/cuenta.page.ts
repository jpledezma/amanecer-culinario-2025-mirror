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
import { PedidoDelivery } from 'src/app/interfaces/pedido-delivery';
import { DeliveryService } from 'src/app/services/db/delivery';

interface Producto {
  nombre: string;
  precio: number;
  cantidad: number;
}

@Component({
  selector: 'app-cuenta',
  templateUrl: './cuenta.page.html',
  styleUrls: ['./cuenta.page.scss'],
  standalone: true,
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
})
export class CuentaPage implements OnInit {
  db = inject(DbService);
  delivery = inject(DeliveryService);
  auth = inject(AuthService);
  router = inject(Router);
  ui = inject(UiService);
  clientState = inject(ClienteStateService);
  pushNotifications = inject(PushNotificationsService);
  scan = inject(ScanService);

  estadoCliente: EstadoCliente;
  pedido?: Pedido | PedidoDelivery;
  esPedidoADomicilio = false;
  productosPedido: Producto[] = [];
  propinaSeleccionada?: number;
  mostrarSpinner = false;

  constructor() {
    addIcons({ qrCode });
    this.estadoCliente = this.clientState.leerEstado();
  }

  get Total() {
    if (!this.pedido) {
      return 0;
    }

    const descuento = (this.pedido.subtotal * this.pedido.descuento) / 100;
    const propina =
      (this.pedido.subtotal * (this.propinaSeleccionada || 0)) / 100;
    const total = this.pedido.subtotal - descuento + propina;
    return total;
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedido();
    this.mostrarSpinner = false;
  }

  async cargarPedido() {
    const idUsuario = this.auth.userDB()?.id;
    if (!idUsuario) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      this.router.navigateByUrl('/');
      return;
    }

    this.esPedidoADomicilio = this.estadoCliente.split('-')[1] === 'delivery';

    let traerPedidos;
    if (this.esPedidoADomicilio) {
      traerPedidos = this.delivery.traerPedidosUsuario.bind(this.delivery);
    } else {
      traerPedidos = this.db.traerPedidosUsuario.bind(this.db);
    }

    const [{ data: pedidos, error: errorPedidos }, platos, bebidas] =
      await Promise.all([
        traerPedidos(this.auth.userDB()?.id || ''),
        this.db.obtenerPlatos(),
        this.db.obtenerBebidas(),
      ]);

    if (errorPedidos || !pedidos || bebidas.length == 0 || platos.length == 0) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      this.router.navigateByUrl('/');
      return;
    }

    this.pedido = pedidos.find((pedido) => pedido.pago_confirmacion !== true);

    // Esto tiene pinta de ser muy ineficiente
    const platosPedido = this.pedido!.productos.cocina.map((plato) => {
      const precio = platos.find((p) => p.id === plato.id)?.precio;
      return {
        nombre: plato.nombre,
        cantidad: plato.cantidad,
        precio: precio || 0,
      };
    });

    const bebidasPedido = this.pedido!.productos.bar.map((bebida) => {
      const precio = bebidas.find((b) => b.id === bebida.id)?.precio;
      return {
        nombre: bebida.nombre,
        cantidad: bebida.cantidad,
        precio: precio || 0,
      };
    });

    this.productosPedido = platosPedido.concat(bebidasPedido);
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

    let pagarCuenta;
    if (this.esPedidoADomicilio) {
      pagarCuenta = this.delivery.pagarCuenta.bind(this.delivery);
    } else {
      pagarCuenta = this.db.pagarCuenta.bind(this.db);
    }

    this.mostrarSpinner = true;
    const error = await pagarCuenta(this.pedido!.id, this.propinaSeleccionada);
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

    if (this.esPedidoADomicilio) {
      this.clientState.setEstado('cuenta-delivery-pagada');
      this.estadoCliente = 'cuenta-delivery-pagada';
    } else {
      this.clientState.setEstado('cuenta-pagada');
      this.estadoCliente = 'cuenta-pagada';
    }
  }

  async enviarNotificaciones() {
    const [
      { data: mozos, error: errorMozos },
      { data: supervisores, error: errorSupervisores },
    ] = await Promise.all([
      this.db.buscarTokensMozos(),
      this.db.buscarTokensSupervisores(),
    ]);
    if (errorMozos || errorSupervisores || !mozos || !supervisores) {
      return;
    }

    const cliente = this.auth.userDB();
    let titulo;
    if (this.esPedidoADomicilio) {
      titulo = `Pago a domicilio realizado - ${cliente?.nombre} ${cliente?.apellido}`;
    } else {
      titulo = `Pago realizado - Mesa ${cliente?.mesa || 'desconocida'}`;
    }

    for (const mozo of mozos) {
      if (this.esPedidoADomicilio) {
        break;
      }
      if (!mozo.token_push) {
        continue;
      }

      this.pushNotifications.enviarNotificacion({
        titulo,
        cuerpo: `El cliente ${cliente?.nombre} ${cliente?.apellido} realizó el pago de su pedido: $${this.Total}`,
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
        titulo,
        cuerpo: `El cliente ${cliente?.nombre} ${cliente?.apellido} realizó el pago de su pedido: $${this.Total}`,
        tokenDispositivo: supervisor.token_push,
        data: { tipo: TipoNotificacion.ClientePagaCuenta },
      });
    }
  }
}
