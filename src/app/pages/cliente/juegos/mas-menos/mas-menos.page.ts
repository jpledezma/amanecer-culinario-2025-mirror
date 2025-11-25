import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonButton,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { AuthService } from 'src/app/services/auth';
import { ClienteStateService } from 'src/app/services/cliente-state';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { DeliveryService } from 'src/app/services/db/delivery';

@Component({
  selector: 'app-mas-menos',
  templateUrl: './mas-menos.page.html',
  styleUrls: ['./mas-menos.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    CommonModule,
    FormsModule,
    SpinnerComponent,
  ],
})
export class MasMenosPage implements OnInit {
  db = inject(DbService);
  delivery = inject(DeliveryService);
  ui = inject(UiService);
  auth = inject(AuthService);
  estadoCliente = inject(ClienteStateService);

  pedido?: { id: number; descuento: number; tipo: 'mesa' | 'delivery' };

  cartas = [
    '../../../../assets/images/cartas/1.png',
    '../../../../assets/images/cartas/2.png',
    '../../../../assets/images/cartas/3.png',
    '../../../../assets/images/cartas/4.png',
    '../../../../assets/images/cartas/5.png',
    '../../../../assets/images/cartas/6.png',
    '../../../../assets/images/cartas/7.png',
    '../../../../assets/images/cartas/8.png',
    '../../../../assets/images/cartas/9.png',
    '../../../../assets/images/cartas/10.png',
    '../../../../assets/images/cartas/11.png',
    '../../../../assets/images/cartas/12.png',
    '../../../../assets/images/cartas/13.png',
  ];

  cartaAleatoria: string = '';
  anteriorCarta: string = '';
  mensaje: string = '';
  mensajeClase: string = '';
  cartasAcertadas: number = 0;
  cartasJugadas: number = 0;
  maximoCartas: number = 10;
  juegoTerminado: boolean = false;
  mostrarSpinner = false;

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedido();
    this.mostrarSpinner = false;
    this.cartaAleatoria = this.obtenerCartaAleatoria();
    if (
      this.pedido?.descuento !== 0 ||
      this.auth.userDB()?.perfil !== 'cliente_registrado'
    ) {
      this.estadoCliente.activarDescuento();
    }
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

  obtenerCartaAleatoria(): string {
    return this.cartas[Math.floor(Math.random() * this.cartas.length)];
  }

  evaluarJugada(esMayor: boolean) {
    if (this.juegoTerminado) return;

    this.anteriorCarta = this.cartaAleatoria;
    this.cartaAleatoria = this.obtenerCartaAleatoria();

    while (this.cartaAleatoria === this.anteriorCarta) {
      this.cartaAleatoria = this.obtenerCartaAleatoria();
    }

    const numAnterior = parseInt(this.anteriorCarta.match(/(\d+)\.png$/)![1]);
    const numActual = parseInt(this.cartaAleatoria.match(/(\d+)\.png$/)![1]);

    if (
      (esMayor && numActual > numAnterior) ||
      (!esMayor && numActual < numAnterior)
    ) {
      this.mensaje = '¡Acertaste!';
      this.mensajeClase = 'mensaje-ganaste';
      this.cartasAcertadas++;
    } else {
      this.mensaje = 'Fallaste.';
      this.mensajeClase = 'mensaje-perdiste';
    }

    this.cartasJugadas++;

    if (this.cartasJugadas >= this.maximoCartas) {
      this.juegoTerminado = true;
      this.mensaje += ` Juego finalizado. Acertaste: ${this.cartasAcertadas}/${this.maximoCartas} cartas`;

      if (
        this.cartasAcertadas >= 7 &&
        this.estadoCliente.puedeAplicarDescuento()
      ) {
        this.aplicarDescuento();
      }
      this.estadoCliente.activarDescuento();
    }
  }

  proximaCartaMas() {
    this.evaluarJugada(true);
  }

  proximaCartaMenor() {
    this.evaluarJugada(false);
  }

  reiniciarJuego() {
    this.juegoTerminado = false;
    this.cartasJugadas = 0;
    this.cartasAcertadas = 0;
    this.mensaje = '';
    this.mensajeClase = '';
    this.cartaAleatoria = this.obtenerCartaAleatoria();
  }

  async aplicarDescuento() {
    if (!this.pedido) return;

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
        '¡Se aplicó un descuento del 10% a tu pedido!',
        'exito'
      );
    }
  }
}
