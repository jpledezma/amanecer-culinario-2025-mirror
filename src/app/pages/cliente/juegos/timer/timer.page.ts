import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonContent,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonFooter,
} from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-perfect-timing',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonContent,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonFooter,
  ],
  templateUrl: './timer.page.html',
  styleUrl: './timer.page.scss',
})
export class TimerPage implements OnInit {
  db = inject(DbService);
  ui = inject(UiService);
  auth = inject(AuthService);
  pedido: any = null;
  ganoDescuento = false; // Bandera para evitar múltiples descuentos por sesión

  buttonIniciarCronometro = true;
  buttonDetenerCronometro = false;
  buttonReiniciarCronometro = false;
  tiempoObtenido: string = '';
  puntuacionObtenida: number = 0;
  segundos: number = 0;
  centesimos: number = 0;
  intervalo: any;

  ngOnInit() {
    this.cargarPedido();
    // Verificar si ya se ganó descuento en esta sesión (persiste al recargar página)
    if (localStorage.getItem('descuentoGanadoSesion')) {
      this.ganoDescuento = true;
    }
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
    this.calcularPuntuacion();

    // Verificar y aplicar descuento si es exactamente 10:10 (puntuacionObtenida === 10) y no se ha aplicado antes
    if (this.puntuacionObtenida === 10 && !this.ganoDescuento) {
      this.aplicarDescuento(20); // 20% de descuento
    }
  }

  reiniciarCronometro() {
    clearInterval(this.intervalo);
    this.segundos = 0;
    this.centesimos = 0;
    this.buttonIniciarCronometro = true;
    this.buttonDetenerCronometro = false;
    this.buttonReiniciarCronometro = false;
    this.tiempoObtenido = '';
    this.puntuacionObtenida = 0;
    // NO resetear ganoDescuento aquí para mantener restricción por sesión
  }

  formatearTiempo(): string {
    return `${this.segundos}:${this.pad(this.centesimos)}`;
  }

  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  calcularPuntuacion() {
    switch (this.tiempoObtenido) {
      case '10:10':
        this.puntuacionObtenida = 10;
        break;
      case '10:05':
      case '10:06':
      case '10:07':
      case '10:08':
      case '10:09':
      case '10:11':
      case '10:12':
      case '10:13':
      case '10:14':
      case '10:15':
        this.puntuacionObtenida = 2;
        break;
      case '10:00':
      case '10:01':
      case '10:02':
      case '10:03':
      case '10:04':
      case '10:16':
      case '10:17':
      case '10:18':
      case '10:19':
      case '10:20':
        this.puntuacionObtenida = 1;
        break;
      default:
        this.puntuacionObtenida = 0;
        break;
    }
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
          `¡Descuento de ${porcentaje}% aplicado por frenar en 10:10!`,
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
