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
    this.cartaAleatoria = this.obtenerCartaAleatoria();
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
}
