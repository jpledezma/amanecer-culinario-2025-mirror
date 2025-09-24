import { inject, Injectable } from '@angular/core';
import {
  ActionSheetController,
  ToastController,
} from '@ionic/angular/standalone';

@Injectable({
  providedIn: 'root',
})
export class UiService {
  actionSheetCtrl = inject(ActionSheetController);
  toastCtrl = inject(ToastController);

  async mostrarToast(
    mensaje: string,
    tipo: 'error' | 'info' | 'exito' = 'info',
    duracion: number = 5000
  ) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: duracion,
      position: 'top',
      swipeGesture: 'vertical',
      cssClass: tipo,
    });

    await toast.present();
  }
}
