import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonContent,
  IonToolbar,
  IonTitle,
  IonFooter,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { AuthService } from 'src/app/services/auth';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { ClienteStateService } from 'src/app/services/cliente-state';
import { DeliveryService } from 'src/app/services/db/delivery';

@Component({
  selector: 'app-perfect-timing',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonContent,
    IonToolbar,
    IonTitle,
    IonFooter,
    SpinnerComponent,
  ],
  templateUrl: './timer.page.html',
  styleUrl: './timer.page.scss',
})
export class TimerPage implements OnInit, OnDestroy {
  db = inject(DbService);
  delivery = inject(DeliveryService);
  ui = inject(UiService);
  auth = inject(AuthService);
  estadoCliente = inject(ClienteStateService);

  ganoDescuento = false;
  pedido?: { id: number; descuento: number; tipo: 'mesa' | 'delivery' };
  mostrarSpinner = false;
  buttonIniciarCronometro = true;
  buttonDetenerCronometro = false;
  buttonReiniciarCronometro = false;
  tiempoObtenido: string = '';
  segundos: number = 0;
  centesimos: number = 0;
  intervalo: any;

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedido();
    this.mostrarSpinner = false;
    if (
      this.pedido?.descuento !== 0 ||
      this.auth.userDB()?.perfil !== 'cliente_registrado'
    ) {
      this.estadoCliente.activarDescuento();
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalo);
  }

  async cargarPedido() {
    const idUsuario = this.auth.userDB()?.id;
    if (!idUsuario) return;

    const { data: pedidos } = await this.db.traerPedidosUsuario(idUsuario);

    if (pedidos) {
      const pedidoEncontrado = pedidos.find((p) => p.pago !== true);
      if (pedidoEncontrado) {
        this.pedido = {
          id: pedidoEncontrado.id,
          descuento: pedidoEncontrado.descuento,
          tipo: 'mesa',
        };
        return;
      }
    }

    const { data: pedidosDelivery } = await this.delivery.traerPedidosUsuario(
      idUsuario
    );

    if (pedidosDelivery) {
      const pedidoEncontrado = pedidosDelivery.find((p) => p.pago !== true);
      if (pedidoEncontrado) {
        this.pedido = {
          id: pedidoEncontrado.id,
          descuento: pedidoEncontrado.descuento,
          tipo: 'delivery',
        };
      }
    }
  }

  iniciarCronometro() {
    this.buttonIniciarCronometro = false;
    this.buttonDetenerCronometro = true;
    this.intervalo = setInterval(() => {
      this.centesimos++;
      if (this.centesimos >= 60) {
        this.centesimos = 0;
        this.segundos++;
      }
    }, 30);
  }

  detenerCronometro() {
    this.buttonDetenerCronometro = false;
    this.buttonReiniciarCronometro = true;
    clearInterval(this.intervalo);
    this.tiempoObtenido = this.formatearTiempo();

    if (
      this.estadoCliente.puedeAplicarDescuento() &&
      this.tiempoObtenido === '5:50' // esto funciona 100% real no fake
    ) {
      this.aplicarDescuento();
    }

    this.estadoCliente.activarDescuento();
  }

  reiniciarCronometro() {
    clearInterval(this.intervalo);
    this.segundos = 0;
    this.centesimos = 0;
    this.buttonIniciarCronometro = true;
    this.buttonDetenerCronometro = false;
    this.buttonReiniciarCronometro = false;
    this.tiempoObtenido = '';
  }

  formatearTiempo(): string {
    return `${this.segundos}:${this.pad(this.centesimos)}`;
  }

  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  async aplicarDescuento() {
    if (!this.pedido) return;

    this.ganoDescuento = true;
    let error;
    if (this.pedido.tipo === 'mesa') {
      error = await this.db.actualizarDescuento(this.pedido.id, 10);
    } else {
      error = await this.delivery.actualizarDescuento(this.pedido.id, 10);
    }

    if (error) {
      this.ui.mostrarToast(
        'No se pudo aplicar el descuento. Ocurrió un error inesperado',
        'error'
      );
    } else {
      this.ui.mostrarToast(
        '¡Se aplicó un descuento del 20% a tu pedido!',
        'exito'
      );
    }
  }
}
