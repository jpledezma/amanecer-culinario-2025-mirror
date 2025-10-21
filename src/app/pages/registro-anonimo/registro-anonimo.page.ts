import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonCard,
  IonIcon,
  IonInput,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { Router, RouterLink } from '@angular/router';
import { Foto } from 'src/app/interfaces/foto';
import { StorageService } from 'src/app/services/storage';
import { UiService } from 'src/app/services/ui';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AuthService } from 'src/app/services/auth';
import { PushNotificationsService } from 'src/app/services/push-notifications';

@Component({
  selector: 'app-registro-anonimo',
  templateUrl: './registro-anonimo.page.html',
  styleUrls: ['./registro-anonimo.page.scss'],
  standalone: true,
  imports: [
    IonInput,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    IonIcon,
    IonCard,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    SpinnerComponent,
  ],
})
export class RegistroAnonimoPage {
  authService = inject(AuthService);
  storageService = inject(StorageService);
  uiService = inject(UiService);
  router = inject(Router);
  pushNotifications = inject(PushNotificationsService);

  form: FormGroup;
  fotoCliente: Foto = { urlFoto: undefined };
  mostrarSpinner = false;

  constructor() {
    addIcons({ cameraOutline });

    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Zá-źÁŹñÑ][a-zA-Zá-źÁŹñÑ ]*'),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Zá-źÁŹñÑ][a-zA-Zá-źÁŹñÑ ]*'),
      ]),
    });
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }

  get apellido(): string {
    return this.form.get('apellido')?.value.trim();
  }

  async tomarFoto() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });

    this.fotoCliente.urlFoto = image.webPath;
    this.fotoCliente.formato = image.format;
  }

  async subirFoto(): Promise<{ error?: any; url?: string }> {
    if (!this.fotoCliente.urlFoto) return { error: 'No hay foto' };
    const res = await fetch(this.fotoCliente.urlFoto);
    const blob = await res.blob();
    const { error, url } = await this.storageService.guardarImagen(
      blob,
      `anonimo-${this.nombre}-${this.apellido}-${Date.now()}`,
      this.fotoCliente.formato!,
      'fotos_usuarios'
    );

    return { error, url };
  }

  async ingresar() {
    this.mostrarSpinner = true;

    const { error: errorStorage, url } = await this.subirFoto();
    if (errorStorage || !url) {
      this.uiService.mostrarToast('No se pudo subir la foto', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { sinDatosCreados, error: errorDb } =
      await this.authService.crearClienteAnonimo(
        this.nombre,
        this.apellido,
        url
      );

    await this.authService.registrarTokenPush(this.pushNotifications.token);
    this.mostrarSpinner = false;

    if (errorDb || sinDatosCreados) {
      this.uiService.mostrarToast('No se pudo registrar el cliente', 'error');
      return;
    }

    localStorage.setItem(
      'usuario_anonimo',
      JSON.stringify(this.authService.userDB())
    );
    this.uiService.mostrarToast('Bienvenido a Amanecer Culinario');
    this.form.reset();
    this.fotoCliente = { urlFoto: undefined };
    this.router.navigateByUrl('/cliente');
  }
}
