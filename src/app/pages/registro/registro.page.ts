import { Component, inject, ElementRef, ViewChild } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { ViewEncapsulation } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { addIcons } from 'ionicons';
import { cameraOutline, barcodeOutline } from 'ionicons/icons';
import { Foto } from 'src/app/interfaces/foto';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { StorageService } from 'src/app/services/storage';
import { UiService } from 'src/app/services/ui';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { DbService } from 'src/app/services/db';
import { ScanService } from 'src/app/services/scan';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    IonicModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    SpinnerComponent,
  ],
})
export class RegistroPage {
  authService = inject(AuthService);
  storageService = inject(StorageService);
  router = inject(Router);
  uiService = inject(UiService);
  dbService = inject(DbService);
  pushNotifications = inject(PushNotificationsService);
  scanService = inject(ScanService);

  registroFallido = false;
  msjRegistroFallido = '';
  mostrarSpinner = false;
  foto: Foto = {};

  form: FormGroup;

  constructor() {
    addIcons({ cameraOutline, barcodeOutline });

    const controlContraseña = new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]);

    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Zá-źÁŹñÑ][a-zA-Zá-źÁŹñÑ ]*'),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Zá-źÁŹñÑ][a-zA-Zá-źÁŹñÑ ]*'),
      ]),
      edad: new FormControl('', [
        Validators.required,
        Validators.min(18),
        Validators.max(99),
      ]),
      dni: new FormControl('', [
        Validators.required,
        Validators.min(1_000_000),
        Validators.max(99_999_999),
      ]),
      correo: new FormControl('', [Validators.required, Validators.email]),
      contraseña: controlContraseña,
      confirmarContraseña: new FormControl('', [
        Validators.required,
        this.validarCoincidenciaContraseña(controlContraseña),
      ]),
    });
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }

  get apellido(): string {
    return this.form.get('apellido')?.value.trim();
  }

  get correo(): string {
    return this.form.get('correo')?.value.trim();
  }

  get edad(): number {
    return Number(this.form.get('edad')?.value);
  }

  get dni(): number {
    return Number(this.form.get('dni')?.value);
  }

  get contraseña(): string {
    return this.form.get('contraseña')?.value;
  }

  get confirmarContraseña(): string {
    return this.form.get('confirmarContraseña')?.value;
  }

  async tomarFoto() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });

    this.foto.urlFoto = image.webPath;
    this.foto.formato = image.format;
  }

  async subirFoto() {
    if (!this.foto.urlFoto) {
      return { error: 'no hay foto' };
    }

    const res = await fetch(this.foto.urlFoto);
    const blob = await res.blob();
    const { error, url } = await this.storageService.guardarImagen(
      blob,
      `${this.correo}`,
      this.foto.formato!,
      'fotos_usuarios'
    );

    return { error, url };
  }

  async registrarUsuario() {
    this.registroFallido = false;
    this.mostrarSpinner = true;

    const { coincidencias, error: errorDB } =
      await this.authService.comprobarExistencia(this.correo, this.dni);

    if (errorDB) {
      this.registroFallido = true;
      this.msjRegistroFallido = 'Ocurrió un error inesperado';
      this.mostrarSpinner = false;
      this.uiService.mostrarToast(this.msjRegistroFallido, 'error');
      return;
    }

    if (coincidencias !== 0) {
      this.registroFallido = true;
      this.msjRegistroFallido = 'El usuario ya existe';
      this.mostrarSpinner = false;
      this.uiService.mostrarToast(this.msjRegistroFallido, 'error');
      return;
    }

    const { url } = await this.subirFoto();

    if (!url) {
      this.registroFallido = true;
      this.msjRegistroFallido = 'No se pudo subir la foto';
      this.mostrarSpinner = false;
      this.uiService.mostrarToast(this.msjRegistroFallido, 'error');
      return;
    }

    const errorAuth = await this.authService.crearCuenta(
      this.correo,
      this.contraseña,
      this.nombre,
      this.apellido,
      this.edad,
      this.dni,
      url
    );

    this.mostrarSpinner = false;

    if (errorAuth) {
      this.registroFallido = true;

      this.msjRegistroFallido =
        'No se pudo registrar. Ocurrió un error inesperado';

      this.uiService.mostrarToast(this.msjRegistroFallido, 'error');
      return;
    }

    this.enviarNotificaciones();
    this.uiService.mostrarToast(
      'Se registró correctamente. En espera de ser aprobado'
    );

    this.form.reset();
    this.router.navigateByUrl('/');
  }

  validarCoincidenciaContraseña(passwordControl: FormControl): ValidatorFn {
    return function (control: AbstractControl): ValidationErrors | null {
      const passwordsMatch = control.value === passwordControl.value;
      if (passwordsMatch) {
        return null;
      } else {
        return { passwordsDoNotMatch: true };
      }
    };
  }

  async enviarNotificaciones() {
    const { data, error } = await this.dbService.buscarTokensSupervisores();
    if (error || !data) {
      return;
    }

    for (const supervisor of data) {
      if (supervisor.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: '¡Nuevo cliente registrado!',
          cuerpo:
            'Se registró un nuevo cliente. Está en la lista de espera para ser aprobado',
          tokenDispositivo: supervisor.token_push,
          data: { tipo: TipoNotificacion.NuevoClienteRegistrado },
        });
      }
    }
  }

  async escanearDni() {
    const datosDni = await this.scanService.escanearDni();
    if (!datosDni) return;

    const edad = this.calcularEdad(datosDni.fechaNacimiento);
    this.form.controls['nombre'].setValue(datosDni.nombre);
    this.form.controls['apellido'].setValue(datosDni.apellido);
    this.form.controls['edad'].setValue(edad);
    this.form.controls['dni'].setValue(datosDni.numeroDni);
  }

  calcularEdad(fechaNacimiento: string): number {
    const fechaSeparada = fechaNacimiento.split('/');
    const fechaFormateada = [
      fechaSeparada[2],
      fechaSeparada[1],
      fechaSeparada[0],
    ].join('-');

    const fechaActual = new Date();
    const edad_ms = fechaActual.getTime() - new Date(fechaFormateada).getTime();
    const edad = edad_ms / 1000 / 60 / 60 / 24 / 365;

    return Math.floor(edad);
  }
}
