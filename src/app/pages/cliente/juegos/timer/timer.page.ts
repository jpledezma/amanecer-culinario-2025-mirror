import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { 
  IonHeader, IonContent, IonToolbar, IonButtons, IonBackButton, 
  IonTitle, IonMenuToggle, IonMenuButton, IonFooter 
} from "@ionic/angular/standalone";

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
    IonMenuToggle,
    IonMenuButton,
    IonFooter
  ],
  templateUrl: './timer.page.html',
  styleUrl: './timer.page.scss'
})
export class TimerPage {
  buttonIniciarCronometro = true;
  buttonDetenerCronometro = false;
  buttonReiniciarCronometro = false;
  tiempoObtenido: string = "";
  puntuacionObtenida: number = 0;
  segundos: number = 0;
  centesimos: number = 0;
  intervalo: any;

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
  }

  reiniciarCronometro() {
    clearInterval(this.intervalo);
    this.segundos = 0;
    this.centesimos = 0;
    this.buttonIniciarCronometro = true;
    this.buttonDetenerCronometro = false;
    this.buttonReiniciarCronometro = false;
    this.tiempoObtenido = "";
    this.puntuacionObtenida = 0;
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
}
