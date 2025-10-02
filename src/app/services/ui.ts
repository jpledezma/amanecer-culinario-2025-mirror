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

  async mostrarActionSheetAceptarCancelar(header: string, cssClass?: string) {
    const actionSheet = await this.actionSheetCtrl.create({
      header: header,
      cssClass: cssClass,
      buttons: [
        {
          text: 'Aceptar',
          data: true,
        },
        {
          text: 'Cancelar',
          data: false,
        },
      ],
    });

    await actionSheet.present();
    const { data } = await actionSheet.onDidDismiss();
    return data;
  }
}
