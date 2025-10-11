import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
} from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-ahorcado',
  templateUrl: './ahorcado.page.html',
  styleUrls: ['./ahorcado.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
})
export class AhorcadoPage implements OnInit {
  db = inject(DbService);
  ui = inject(UiService);
  auth = inject(AuthService);
  pedido: any = null;

  palabra = '';
  espacioLetras = '';
  letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  letrasSeleccionadas: string[] = [];
  intentos = 0;
  maximoIntentos = 6;
  ganoDescuento = false; // Bandera para evitar múltiples descuentos por sesión
  gameOver = false;
  mensaje = '';
  puntos = 0;
  cantidadDeJuegos = 0;
  palabras: string[] = [
    'mujer',
    'perro',
    'amigo',
    'llama',
    'juego',
    'saco',
    'plano',
    'tonto',
    'piano',
    'perla',
    'lugar',
    'canto',
    'mismo',
    'silla',
    'coche',
    'fuego',
    'gatos',
    'rango',
    'pista',
    'sabor',
    'vapor',
    'carta',
    'barco',
    'robar',
    'largo',
    'sueño',
    'cielo',
    'finca',
    'tigre',
    'pasta',
    'sano',
    'luzca',
    'lunes',
    'mundo',
    'torre',
    'niño',
    'nieve',
    'poder',
    'lento',
    'diosa',
    'peral',
    'banco',
    'calma',
    'salto',
    'bosco',
    'marca',
    'causa',
    'beso',
    'pilar',
    'media',
    'mujer',
    'perro',
    'amigo',
    'llama',
    'juego',
    'saco',
    'plano',
    'tonto',
    'piano',
    'perla',
    'lugar',
    'canto',
    'mismo',
    'silla',
    'coche',
    'fuego',
    'gatos',
    'rango',
    'pista',
    'sabor',
    'vapor',
    'carta',
    'barco',
    'robar',
    'largo',
    'sueño',
    'cielo',
    'finca',
    'tigre',
    'pasta',
    'sano',
    'luzca',
    'lunes',
    'mundo',
    'torre',
    'niño',
    'nieve',
    'poder',
    'lento',
    'diosa',
    'peral',
    'banco',
    'calma',
    'salto',
    'bosco',
    'marca',
    'causa',
    'beso',
    'pilar',
    'media',
    'mujer',
    'perro',
    'amigo',
    'llama',
    'juego',
    'saco',
    'plano',
    'tonto',
    'piano',
    'perla',
    'lugar',
    'canto',
    'mismo',
    'silla',
    'coche',
    'fuego',
    'gatos',
    'rango',
    'pista',
    'sabor',
    'vapor',
    'carta',
    'barco',
    'robar',
    'largo',
    'sueño',
    'cielo',
    'finca',
    'tigre',
    'pasta',
    'sano',
    'luzca',
    'lunes',
    'mundo',
    'torre',
    'niño',
    'nieve',
    'poder',
    'lento',
    'diosa',
    'peral',
    'banco',
    'calma',
    'salto',
    'bosco',
    'marca',
    'causa',
    'beso',
    'pilar',
    'media',
    'mujer',
    'perro',
    'amigo',
    'llama',
    'juego',
    'saco',
    'plano',
    'tonto',
    'piano',
    'perla',
    'lugar',
    'canto',
    'mismo',
    'silla',
    'coche',
    'fuego',
    'gatos',
    'rango',
    'pista',
    'sabor',
    'vapor',
    'carta',
    'barco',
    'robar',
    'largo',
    'sueño',
    'cielo',
    'finca',
    'tigre',
    'pasta',
    'sano',
    'luzca',
    'lunes',
    'mundo',
    'torre',
    'niño',
    'nieve',
    'poder',
    'lento',
    'diosa',
    'peral',
    'banco',
    'calma',
    'salto',
    'bosco',
    'marca',
    'causa',
    'beso',
    'pilar',
    'media',
  ];

  ngOnInit(): void {
    this.palabraAleatoria();
    console.log(this.palabra);
    this.inicializarJuego();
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

  palabraAleatoria() {
    const randomIndex = Math.floor(Math.random() * this.palabras.length);
    let palabraOriginal = this.palabras[randomIndex];
    this.palabra = palabraOriginal
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
  }

  inicializarJuego() {
    this.espacioLetras = '_'.repeat(this.palabra.length);
    this.letrasSeleccionadas = [];
    this.intentos = 0;
    this.gameOver = false;
    this.mensaje = '';
    this.puntos = 0;
  }

  seleccionarLetra(letter: string): void {
    if (this.gameOver || this.letrasSeleccionadas.includes(letter)) return;
    this.letrasSeleccionadas.push(letter);
    if (this.palabra.includes(letter)) {
      this.actualizarPalabra(letter);
    } else {
      this.intentos++;
    }
    this.verificarFin();
  }

  actualizarPalabra(letra: string): void {
    let nuevaPalabra = '';
    for (let i = 0; i < this.palabra.length; i++) {
      nuevaPalabra += this.letrasSeleccionadas.includes(this.palabra[i])
        ? this.palabra[i]
        : '_';
    }
    this.espacioLetras = nuevaPalabra;
  }

  verificarFin(): void {
    if (this.espacioLetras === this.palabra) {
      this.gameOver = true;
      const intentosUsados = this.intentos;

      if (intentosUsados <= 1) this.puntos = 3;
      else if (intentosUsados == 2) this.puntos = 2;
      else this.puntos = 1;

      this.mensaje = `¡Ganaste! Sumaste ${this.puntos} puntos.`;

      if (this.cantidadDeJuegos === 0) {
        this.aplicarDescuento(15); // Renombrado para consistencia
      }
    } else if (this.intentos >= this.maximoIntentos) {
      this.gameOver = true;
      this.mensaje = `Perdiste. La palabra era: ${this.palabra}`;
      this.puntos = 0;
    }
  }

  reiniciar(): void {
    this.palabraAleatoria();
    console.log(this.palabra);
    this.inicializarJuego();
    this.cantidadDeJuegos++;
    // NO resetear ganoDescuento aquí para mantener restricción por sesión
  }

  // Método renombrado y modificado: Aplica descuento solo si no se ha ganado en la sesión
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
          `¡Descuento de ${porcentaje}% aplicado por completar el primer juego!`,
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
