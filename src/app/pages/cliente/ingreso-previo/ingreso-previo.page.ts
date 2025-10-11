import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
} from '@ionic/angular/standalone';
import { QRCodeComponent } from 'angularx-qrcode';

@Component({
  selector: 'app-ingreso-previo',
  templateUrl: './ingreso-previo.page.html',
  styleUrls: ['./ingreso-previo.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonCardContent,
    IonCardTitle,
    IonCardHeader,
    IonCard,
    IonContent,
    IonTitle,
    IonToolbar,
    IonHeader,
    QRCodeComponent,
  ],
})
export class IngresoPrevioPage {
  router = inject(Router);
  qrData = 'https://tu-app.com/inicio';

  simularEscaneo() {
    // Redirige directamente como si se escaneó el QR
    this.router.navigateByUrl('/cliente/inicio');
  }
}
