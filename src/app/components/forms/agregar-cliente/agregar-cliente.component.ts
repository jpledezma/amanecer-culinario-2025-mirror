import {
  IonInput,
  IonButton,
  IonCard,
  IonIcon,
  ActionSheetController,
} from '@ionic/angular/standalone';
import { AuthService } from '../../../services/auth';
import { Component, inject, OnDestroy } from '@angular/core';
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
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { StorageService } from 'src/app/services/storage';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Foto } from 'src/app/interfaces/foto';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-agregar-cliente',
  templateUrl: './agregar-cliente.component.html',
  styleUrls: ['./agregar-cliente.component.scss'],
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
export class AgregarClienteComponent implements OnDestroy {
  registroFallido = false;
  authService = inject(AuthService);
  msjRegistroFallido = '';
  comunicacionService = inject(ComunicacionComponentesService);
  fotosCliente: Foto[];
  storageService = inject(StorageService);
  actionSheetCtrl = inject(ActionSheetController);
  form: FormGroup;
  dbService = inject(DbService);

  mostrarSpinner = false;

  constructor() {
    const controlContraseña = new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]);
    this.fotosCliente = [{ urlFoto: undefined }];
    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      Apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      correo: new FormControl('', [Validators.required]),
      Dni: new FormControl('', [
        Validators.required,
        Validators.min(1_000_000),
        Validators.max(99_999_999),
      ]),
      edad: new FormControl('', [
        Validators.required,
        Validators.min(18),
        Validators.max(99),
      ]),
      Contraseña: controlContraseña,
      confirmarContraseña: new FormControl('', [
        Validators.required,
        this.validarCoincidenciaContraseña(controlContraseña),
      ]),
    });
  }

  ngOnDestroy(): void {}
  async mostrarActionSheet(index: number) {
    const actionSheet = this.actionSheetCtrl.create({
      header: 'Seleccionar origen',
      buttons: [
        {
          text: 'Cámara',
          handler: async () => {
            await this.tomarFoto(index, CameraSource.Camera);
          },
        },
        {
          text: 'Álbum de fotos',
          handler: async () => {
            await this.tomarFoto(index, CameraSource.Photos);
          },
        },
      ],
    });

    (await actionSheet).present();
  }

  async tomarFoto(index: number, origen: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: origen,
    });

    this.fotosCliente[index].urlFoto = image.webPath;
    this.fotosCliente[index].formato = image.format;
  }
  get todasFotosTomadas(): boolean {
    for (const foto of this.fotosCliente) {
      if (!foto.urlFoto) {
        return false;
      }
    }
    return true;
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }
  get apellido(): string {
    return this.form.get('Apellido')?.value.trim();
  }
  get correo(): string {
    return this.form.get('correo')?.value.trim();
  }
  get Dni(): number {
    return this.form.get('Dni')?.value.trim();
  }
  get Contraseña(): string {
    return this.form.get('Contraseña')?.value.trim();
  }

  get edad(): number {
    return Number(this.form.get('edad')?.value);
  }

  registerClient() {
    //console.log('Mesa Libre:', this.formLibres.value);
    // Acá podrías mandar a Supabase o API
  }
  async AgregarCliente() {
    const { urls, error: errorfoto } = await this.subirFotos();

    this.registroFallido = false;
    this.mostrarSpinner = true;
    const error = await this.authService.crearCuenta(
      this.correo,
      this.Contraseña,
      this.nombre,
      this.apellido,
      this.edad,
      this.Dni,
      urls![0]
    );

    this.mostrarSpinner = false;

    if (error) {
      this.registroFallido = true;
      if (error.code === 'user_already_exists') {
        this.msjRegistroFallido = 'El usuario ya existe';
      } else {
        this.msjRegistroFallido =
          'No se pudo registrar. Ocurrió un error inesperado';
      }

      // mostrar toast
      return;
    }

    this.form.reset();
    //this.router.navigateByUrl('/');
  }
  validarCoincidenciaContraseña(passwordControl: FormControl): ValidatorFn {
    return function (control: AbstractControl): ValidationErrors | null {
      console.log(passwordControl);
      console.log(passwordControl.value);
      console.log(control.value);
      const passwordsMatch = control.value === passwordControl.value;
      if (passwordsMatch) {
        return null;
      } else {
        return { passwordsDoNotMatch: true };
      }
    };
  }
  mostrarToast(arg0: string, arg1: string) {
    throw new Error('Method not implemented.');
  }

  async subirFotos(): Promise<{ error?: any; urls?: string[] }> {
    const urls: string[] = [];
    for (let i = 0; i < this.fotosCliente.length; i++) {
      const foto = this.fotosCliente[i];
      const res = await fetch(foto.urlFoto!);
      const blob = await res.blob();
      const { error, url } = await this.storageService.guardarImagen(
        blob,
        `${this.nombre}-${i}`,
        foto.formato!,
        'fotos_usuarios'
      );

      if (error) {
        return { error: error };
      }
      urls.push(url!);
    }

    return { urls: urls };
  }
}
