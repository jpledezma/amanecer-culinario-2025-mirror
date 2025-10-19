import {
  IonInput,
  IonButton,
  IonCard,
  IonIcon,
  ActionSheetController,
} from '@ionic/angular/standalone';
import { AuthService } from '../../../services/auth';
import { Component, inject } from '@angular/core';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import {
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
  FormControl,
  ValidatorFn,
  ValidationErrors,
  AbstractControl,
} from '@angular/forms';
import { addIcons } from 'ionicons';
import { personAdd, cameraOutline, barcodeOutline } from 'ionicons/icons';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { StorageService } from 'src/app/services/storage';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Foto } from 'src/app/interfaces/foto';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { ScanService } from 'src/app/services/scan';

@Component({
  selector: 'app-agregar-cliente',
  templateUrl: './agregar-cliente.component.html',
  styleUrls: ['./agregar-cliente.component.scss', '../formularios.scss'],
  imports: [
    SpinnerComponent,
    FormsModule,
    ReactiveFormsModule,
    IonInput,
    IonButton,
    IonCard,
    IonIcon,
  ],
})
export class AgregarClienteComponent {
  registroFallido = false;
  authService = inject(AuthService);
  comunicacionService = inject(ComunicacionComponentesService);
  storageService = inject(StorageService);
  actionSheetCtrl = inject(ActionSheetController);
  dbService = inject(DbService);
  uiService = inject(UiService);
  scanService = inject(ScanService);

  mostrarSpinner = false;
  msjRegistroFallido = '';
  foto: Foto = {};
  form: FormGroup;

  constructor() {
    addIcons({ barcodeOutline, cameraOutline });
    const controlContraseña = new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]);
    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      correo: new FormControl('', [Validators.required]),
      dni: new FormControl('', [
        Validators.required,
        Validators.min(1_000_000),
        Validators.max(99_999_999),
      ]),
      edad: new FormControl('', [
        Validators.required,
        Validators.min(18),
        Validators.max(99),
      ]),
      contraseña: controlContraseña,
      confirmarContraseña: new FormControl('', [
        Validators.required,
        this.validarCoincidenciaContraseña(controlContraseña),
      ]),
    });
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

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }
  get apellido(): string {
    return this.form.get('apellido')?.value.trim();
  }
  get correo(): string {
    return this.form.get('correo')?.value.trim();
  }
  get Dni(): number {
    return this.form.get('dni')?.value.trim();
  }
  get Contraseña(): string {
    return this.form.get('contraseña')?.value.trim();
  }

  get edad(): number {
    return Number(this.form.get('edad')?.value);
  }

  async AgregarCliente() {
    const { url } = await this.subirFoto();
    if (!url) {
      this.mostrarSpinner = false;
      this.uiService.mostrarToast(
        'Error al subir la foto del empleado',
        'error'
      );
      return;
    }

    this.registroFallido = false;
    this.mostrarSpinner = true;
    const error = await this.authService.crearCuenta(
      this.correo,
      this.Contraseña,
      this.nombre,
      this.apellido,
      this.edad,
      this.Dni,
      url,
      false,
      'cliente_registrado'
    );

    this.mostrarSpinner = false;

    if (error) {
      this.registroFallido = true;
      if (error.code === 'user_already_exists') {
        this.msjRegistroFallido = 'El usuario ya existe';
        this.uiService.mostrarToast('El usuario ya existe', 'error');
      } else {
        this.msjRegistroFallido =
          'No se pudo registrar. Ocurrió un error inesperado';
        this.uiService.mostrarToast(
          'No se pudo registrar. Error inesperado',
          'error'
        );
      }

      return;
    }

    this.uiService.mostrarToast('¡Cliente registrado con éxito!', 'exito');
    this.form.reset();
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

  async escanearDni() {
    const datosDni = await this.scanService.escanearDni();
    if (!datosDni) return;

    const edad = this.calcularEdad(datosDni.fechaNacimiento);
    this.form.controls['nombre'].setValue(datosDni.nombre);
    this.form.controls['apellido'].setValue(datosDni.apellido);
    this.form.controls['edad'].setValue(edad);
    this.form.controls['dni'].setValue(datosDni.numeroDni);
    if (datosDni.cuil) {
      this.form.controls['cuil'].setValue(datosDni.cuil);
    }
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
