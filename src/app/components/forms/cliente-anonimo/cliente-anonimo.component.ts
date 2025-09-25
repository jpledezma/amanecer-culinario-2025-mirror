import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonBackButton,
  IonInput,
  IonHeader,
  IonCard,
  IonToolbar,
  IonIcon,
  IonButtons,
  IonTitle,
  ActionSheetController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cameraOutline, personOutline, add } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { StorageService } from 'src/app/services/storage';
import { DbService } from 'src/app/services/db';

interface Foto {
  urlFoto?: string;
  formato?: string;
}

@Component({
  selector: 'app-cliente-anonimo',
  templateUrl: './cliente-anonimo.component.html',
  styleUrls: ['./cliente-anonimo.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SpinnerComponent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonInput,
    IonCard,
    IonIcon
  ],
})
export class ClienteAnonimoComponent {
  form: FormGroup;
  fotoCliente: Foto = { urlFoto: undefined };
  mostrarSpinner = false;

  storageService = inject(StorageService);
  actionSheetCtrl = inject(ActionSheetController);
  toastCtrl = inject(ToastController);
  dbService = inject(DbService);
  router = inject(Router);

  constructor() {
    addIcons({ cameraOutline, personOutline, add });

    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ])
    });
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }

  async mostrarActionSheet() {
    const actionSheet = this.actionSheetCtrl.create({
      header: 'Seleccionar origen',
      buttons: [
        {
          text: 'Cámara',
          handler: async () => {
            await this.tomarFoto(CameraSource.Camera);
          },
        },
        {
          text: 'Álbum de fotos',
          handler: async () => {
            await this.tomarFoto(CameraSource.Photos);
          },
        },
      ],
    });

    (await actionSheet).present();
  }

  async tomarFoto(origen: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: origen,
    });

    this.fotoCliente.urlFoto = image.webPath;
    this.fotoCliente.formato = image.format;
  }

  async mostrarToast(mensaje: string, tipo?: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 4000,
      position: 'top',
      cssClass: tipo === 'error' ? 'toast-error' : 'toast-success',
    });
    await toast.present();
  }

  async subirFoto(): Promise<{ error?: any; url?: string }> {
    if (!this.fotoCliente.urlFoto) return { error: 'No hay foto' };
    const res = await fetch(this.fotoCliente.urlFoto);
    const blob = await res.blob();
    const { error, url } = await this.storageService.guardarImagen(
      blob,
      `${this.nombre}`,
      this.fotoCliente.formato!,
      'fotos_usuarios'
    );
    if (error) return { error };
    return { url };
  }

  async agregarCliente() {
    this.mostrarSpinner = true;

    const { error: errorStorage, url } = await this.subirFoto();
    if (errorStorage) {
      this.mostrarToast('No se pudo subir la foto', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const errorDb = await this.dbService.agregarUsuarioAnonimo({
      nombre: this.nombre,
      url_foto: url!,
    });

    this.mostrarSpinner = false;

    if (errorDb) {
      this.mostrarToast('No se pudo registrar el cliente', 'error');
      return;
    }

    this.mostrarToast('Cliente anónimo registrado correctamente');

    this.form.reset();
    this.fotoCliente = { urlFoto: undefined };

    this.router.navigateByUrl('/cliente');
  }
}
