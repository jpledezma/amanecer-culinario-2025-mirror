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
  IonCardContent,
  IonText,
} from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { AuthService } from 'src/app/services/auth';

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
  ],
})
export class MasMenosPage implements OnInit {
  db = inject(DbService);
  ui = inject(UiService);
  auth = inject(AuthService);
  pedido: any = null;
  ganoDescuento = false; // Bandera para evitar múltiples descuentos por sesión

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
  ];

  cartaAleatoria: string = '';
  anteriorCarta: string = '';
  mensaje: string = '';
  mensajeClase: string = '';
  cartasAcertadas: number = 0;
  cartasJugadas: number = 0;
  maximoCartas: number = 10;
  juegoTerminado: boolean = false;

  ngOnInit() {
    this.cargarPedido();
    // Verificar si ya se ganó descuento en esta sesión (persiste al recargar página)
    if (localStorage.getItem('descuentoGanadoSesion')) {
      this.ganoDescuento = true;
    }
    this.cartaAleatoria = this.obtenerCartaAleatoria();
  }

  async cargarPedido() {
    try {
      const {
        data: { user },
      } = await this.auth.supabase.auth.getUser();
      if (!user) {
        console.warn('Usuario no logueado');
        return;
      }

      const { data: pedidos, error } = await this.db.traerPedidosUsuario(
        user.id
      );
      if (error) {
        console.error('Error al cargar pedidos:', error);
        return;
      }

      const ultimoPedido = pedidos?.[0];

      if (ultimoPedido) {
        this.pedido = ultimoPedido;
        console.log('Pedido cargado para descuento:', this.pedido.id);
      } else {
        console.warn('No se encontró ningún pedido para el usuario');
      }
    } catch (err) {
      console.error('Error al cargar pedido:', err);
      this.ui.mostrarToast('Error al cargar datos del pedido', 'error');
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

      // Verificar y aplicar descuento si acertó 5 o más y no se ha aplicado antes
      if (this.cartasAcertadas >= 5 && !this.ganoDescuento) {
        this.aplicarDescuento(10); // 10% de descuento
      }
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
    // NO resetear ganoDescuento aquí para mantener restricción por sesión
  }

  // Método para aplicar descuento genérico (solo una vez por sesión)
  async aplicarDescuento(porcentaje: number) {
    if (this.ganoDescuento) {
      console.log('Ya se ganó un descuento en esta sesión, no se aplica más');
      return; // Bloquea reaplicación
    }

    if (!this.pedido || !this.pedido.id) {
      console.warn('No hay pedido disponible para aplicar descuento');
      this.ui.mostrarToast('No hay pedido activo para descuento', 'info');
      return;
    }

    try {
      const error = await this.db.actualizarDescuento(
        this.pedido.id,
        porcentaje
      );
      if (error) {
        console.error('Error al actualizar descuento:', error);
        this.ui.mostrarToast('Error al aplicar descuento', 'error');
      } else {
        console.log(
          `Descuento de ${porcentaje}% aplicado al pedido:`,
          this.pedido.id
        );
        this.ui.mostrarToast(
          `¡Descuento de ${porcentaje}% aplicado por acertar ${this.cartasAcertadas} cartas!`,
          'exito'
        );
        this.ganoDescuento = true;
        localStorage.setItem('descuentoGanadoSesion', 'true'); // Marcar sesión como ganada
      }
    } catch (err) {
      console.error('Error inesperado en aplicarDescuento:', err);
      this.ui.mostrarToast('Error al procesar descuento', 'error');
    }
  }
}
