import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonInput,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  ModalController,
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-rechazo-modal',
  template: `
    <ion-header>
      <ion-toolbar color="danger">
        <ion-title>Rechazar reserva</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p class="motivo-label">Indica el motivo del rechazo:</p>

      <ion-input
        placeholder="Motivo..."
        [(ngModel)]="motivo"
        fill="outline"
        class="motivo-input"
      ></ion-input>

      <div class="botones-wrapper">
        <ion-button expand="block" color="danger" (click)="cerrar()"
          >Enviar</ion-button
        >

        <ion-button
          expand="block"
          fill="outline"
          color="medium"
          (click)="cancelar()"
          >Cancelar</ion-button
        >
      </div>
    </ion-content>
  `,
  standalone: true,
  imports: [
    CommonModule,
    IonButton,
    IonInput,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    FormsModule,
  ],
})
export class RechazoModalComponent {
  motivo: string = '';
  private modalCtrl = inject(ModalController);
  private uiService = inject(UiService);

  cerrar() {
    const motivoLimpio = this.motivo.trim();

    if (motivoLimpio === '') {
      this.uiService.mostrarToast(
        'Debes completar el motivo del rechazo.',
        'error',
        4000
      );

      return;
    }

    this.modalCtrl.dismiss(motivoLimpio);
  }

  cancelar() {
    this.modalCtrl.dismiss(null);
  }
}
