import { Component, inject, OnDestroy } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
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
  ActionSheetController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAdd, cameraOutline } from 'ionicons/icons';
import { StorageService } from 'src/app/services/storage';
import { DbService } from 'src/app/services/db';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { AuthService } from 'src/app/services/auth';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { UiService } from 'src/app/services/ui';
import { Foto } from 'src/app/interfaces/foto';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-agregar-empleado',
  templateUrl: './agregar-empleado.component.html',
  styleUrls: ['./agregar-empleado.component.scss', '../formularios.scss'],
  imports: [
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
  dbService = inject(DbService);
  auth = inject(AuthService);
  uiService = inject(UiService);
  actionSheetCtrl = inject(ActionSheetController);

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
    addIcons({ personAdd, cameraOutline });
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
        Validators.pattern(/^\d{11}$/),
      ]),
      correo: new FormControl('', [Validators.required, Validators.email]),
      contraseña: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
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

  get cuil(): string {
    return this.form.get('cuil')?.value;
  }

  get contraseña(): string {
    return this.form.get('contraseña')?.value;
  }

  seleccionarCargo(event: Event) {
    const target = event.target as HTMLInputElement;
    const valor = target.value;
    this.cargoSeleccionado = valor;
  }

  ngOnDestroy(): void {
    this.comunicacionService.setFormEmpleadoAbierto(false);
  }

  async registrarEmpleado() {
    this.mostrarSpinner = true;

    const { coincidencias, error: errorDB } =
      await this.auth.comprobarExistencia(this.correo, this.dni);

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

    try {
      // 1. Guardar sesión del dueño
      const { data: sessionData } = await this.auth.supabase.auth.getSession();
      const sesionDueno = sessionData.session;

      // 2. Crear la cuenta del empleado
      const { data, error: errorAuth } = await this.auth.supabase.auth.signUp({
        email: this.correo,
        password: this.contraseña,
      });

      if (errorAuth) {
        this.uiService.mostrarToast('Error al registrar el empleado!', 'error');
        console.error('Error auth al crear empleado:', errorAuth);
        this.mostrarSpinner = false;
        return;
      }

      // 3. Insertar en la tabla usuarios
      const { error: errorDB2 } = await this.auth.supabase
        .from('usuarios')
        .insert({
          id: data.user!.id,
          nombre: this.nombre,
          apellido: this.apellido,
          edad: this.edad,
          email: this.correo,
          dni: this.dni,
          cuil: this.cuil,
          perfil: this.cargoSeleccionado,
          url_foto: url,
        });

      if (errorDB2) {
        this.uiService.mostrarToast('Error al registrar el empleado!', 'error');
        console.error('Error DB al crear empleado:', errorDB2);
        this.mostrarSpinner = false;
        return;
      }

      // 4. Cerrar sesión del empleado
      await this.auth.supabase.auth.signOut();

      // 5. Restaurar sesión del dueño
      if (sesionDueno) {
        await this.auth.supabase.auth.setSession({
          access_token: sesionDueno.access_token,
          refresh_token: sesionDueno.refresh_token,
        });
      }
    } catch (e) {
      this.uiService.mostrarToast('Error al registrar el empleado!', 'error');
      console.error('Error inesperado al registrar empleado:', e);
    }

    this.uiService.mostrarToast('Empleado agregado con éxito!', 'exito');
    this.mostrarSpinner = false;
    this.comunicacionService.setFormEmpleadoAbierto(false);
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
}
