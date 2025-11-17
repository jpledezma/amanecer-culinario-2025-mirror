import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButton,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { AuthService } from 'src/app/services/auth';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { Pedido } from 'src/app/interfaces/pedido';
import { ClienteStateService } from 'src/app/services/cliente-state';

@Component({
  selector: 'app-ahorcado',
  templateUrl: './ahorcado.page.html',
  styleUrls: ['./ahorcado.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonButton,
    IonToolbar,
    IonHeader,
    SpinnerComponent,
  ],
})
export class AhorcadoPage implements OnInit {
  db = inject(DbService);
  ui = inject(UiService);
  auth = inject(AuthService);
  estadoCliente = inject(ClienteStateService);

  pedido?: Pedido;
  mostrarSpinner = false;
  palabra = '';
  espacioLetras = '';
  letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  letrasSeleccionadas: string[] = [];
  intentos = 0;
  maximoIntentos = 6;
  gameOver = false;
  mensaje = '';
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

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedido();
    this.mostrarSpinner = false;

    this.palabraAleatoria();
    console.log(this.palabra);
    this.inicializarJuego();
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

    const { data: pedidos, error } = await this.db.traerPedidosUsuario(
      idUsuario
    );
    if (pedidos) {
      this.pedido = pedidos.find((p) => p.pago !== true);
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
      this.mensaje = `¡Ganaste!`;

      if (
        this.cantidadDeJuegos === 0 &&
        this.estadoCliente.puedeAplicarDescuento()
      ) {
        this.aplicarDescuento();
      }
      this.estadoCliente.activarDescuento();
    } else if (this.intentos >= this.maximoIntentos) {
      this.gameOver = true;
      this.mensaje = `Perdiste. La palabra era: ${this.palabra}`;
      this.estadoCliente.activarDescuento();
    }
  }

  reiniciar(): void {
    this.palabraAleatoria();
    console.log(this.palabra);
    this.inicializarJuego();
    this.cantidadDeJuegos++;
  }

  async aplicarDescuento() {
    if (!this.pedido) return;

    const error = await this.db.actualizarDescuento(this.pedido.id, 15);
    if (error) {
      this.ui.mostrarToast(
        'No se pudo aplicar el descuento. Ocurrió un error inesperado',
        'error'
      );
    } else {
      this.ui.mostrarToast(
        '¡Se aplicó un descuento del 15% a tu pedido!',
        'exito'
      );
    }
  }
}
