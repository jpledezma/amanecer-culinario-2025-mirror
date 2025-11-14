import { Component, inject, OnDestroy } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
  // Importar elementos para validador personalizado
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import {
  IonAccordion,
  IonAccordionGroup,
  IonList,
  IonItem,
  IonRadio,
  IonRadioGroup,
  IonInput,
  IonButton,
  IonCard,
  IonLabel,
  IonIcon,
  IonInputPasswordToggle,
  IonFooter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAdd, cameraOutline, barcodeOutline } from 'ionicons/icons';
import { StorageService } from 'src/app/services/storage';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { AuthService } from 'src/app/services/auth';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { UiService } from 'src/app/services/ui';
import { Foto } from 'src/app/interfaces/foto';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { CommonModule } from '@angular/common';
import { ScanService } from 'src/app/services/scan';

@Component({
  selector: 'app-agregar-empleado',
  templateUrl: './agregar-empleado.component.html',
  styleUrls: ['./agregar-empleado.component.scss', '../formularios.scss'],
  imports: [
    IonFooter,
    IonAccordion,
    IonAccordionGroup,
    CommonModule,
    IonList,
    IonItem,
    IonRadio,
    IonRadioGroup,
    IonLabel,
    IonButton,
    IonInput,
    IonCard,
    IonInputPasswordToggle,
    IonIcon,
    FormsModule,
    ReactiveFormsModule,
    SpinnerComponent,
  ],
})
export class AgregarEmpleadoComponent implements OnDestroy {
  form: FormGroup;

  comunicacionService = inject(ComunicacionComponentesService);
  storageService = inject(StorageService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  scanService = inject(ScanService);

  foto: Foto = {};
  mostrarSpinner = false;
  cargoSeleccionado = '';
  cargos = [
    { nombre: 'Bartender', perfil: 'bartender' },
    { nombre: 'Cocinero', perfil: 'cocinero' },
    { nombre: 'Maître', perfil: 'maitre' },
    { nombre: 'Mozo', perfil: 'mozo' },
  ];

  constructor() {
    addIcons({ personAdd, cameraOutline, barcodeOutline });

    // Definimos el control de contraseña para poder pasarlo al validador de confirmación
    const controlContraseña = new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]);

    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$'),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$'),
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
      cuil: new FormControl('', [
        Validators.required,
        Validators.min(1000000000),
        Validators.max(99999999999),
      ]),
      correo: new FormControl('', [Validators.required, Validators.email]),
      contraseña: controlContraseña,
      // INSERCIÓN: Campo Confirmar Contraseña con validador personalizado
      confirmarContraseña: new FormControl('', [
        Validators.required,
        this.validarCoincidenciaContraseña(controlContraseña),
      ]),
      // FIN INSERCIÓN
    });
  }

  // INSERCIÓN: Validador personalizado para chequear que ambas contraseñas coincidan
  validarCoincidenciaContraseña(passwordControl: FormControl): ValidatorFn {
    return function (control: AbstractControl): ValidationErrors | null {
      // Solo compara si la contraseña original tiene un valor
      if (!passwordControl.value) {
        return null; // Si no hay valor en contraseña, no validamos la coincidencia
      }
      const passwordsMatch = control.value === passwordControl.value;
      return passwordsMatch ? null : { passwordsDoNotMatch: true };
    };
  }
  // FIN INSERCIÓN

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

  get cuil(): number {
    return this.form.get('cuil')?.value;
  }

  get contraseña(): string {
    return this.form.get('contraseña')?.value;
  }

  // INSERCIÓN: Getter para confirmarContraseña
  get confirmarContraseña(): string {
    return this.form.get('confirmarContraseña')?.value;
  }
  // FIN INSERCIÓN

  seleccionarCargo(event: Event) {
    const target = event.target as HTMLInputElement;
    const valor = target.value;
    this.cargoSeleccionado = valor;
  }

  ngOnDestroy(): void {
    this.comunicacionService.setFormEmpleadoAbierto(false);
  }

  async registrarEmpleado() {
    // La validación form.valid ya verifica que las contraseñas coincidan gracias al validador
    if (
      this.form.invalid ||
      this.cargoSeleccionado === '' ||
      !this.foto.urlFoto
    ) {
      this.uiService.mostrarToast(
        'Por favor, completa todos los campos y toma la foto.',
        'error'
      );
      return;
    }

    this.mostrarSpinner = true;

    const { coincidencias, error: errorDB } =
      await this.authService.comprobarExistencia(this.correo, this.dni);

    if (errorDB) {
      this.mostrarSpinner = false;
      this.uiService.mostrarToast('Error inesperado', 'error');
      return;
    }

    if (coincidencias !== 0) {
      this.mostrarSpinner = false;
      this.uiService.mostrarToast('El empleado ya existe', 'error');
      return;
    }

    const { url } = await this.subirFoto();
    if (!url) {
      this.mostrarSpinner = false;
      this.uiService.mostrarToast(
        'Error al subir la foto del empleado',
        'error'
      );
      return;
    }

    const error = await this.authService.crearCuenta(
      this.correo,
      this.contraseña,
      this.nombre,
      this.apellido,
      this.edad,
      this.dni,
      url,
      false,
      this.cargoSeleccionado,
      this.cuil
    );

    this.mostrarSpinner = false;

    if (error) {
      this.uiService.mostrarToast(
        'No se pudo agregar al empleado. Error inesperado',
        'error'
      );
      return;
    }

    this.uiService.mostrarToast('¡Empleado agregado con éxito!', 'exito');
    this.comunicacionService.setFormEmpleadoAbierto(false);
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
