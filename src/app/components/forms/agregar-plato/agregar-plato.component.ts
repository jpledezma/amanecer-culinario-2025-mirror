import { Component, inject, output } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  IonInput,
  IonButton,
  IonCard,
  IonTextarea,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, cameraOutline } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { StorageService } from 'src/app/services/storage';

interface Foto {
  urlFoto?: string;
  formato?: string;
}

@Component({
  selector: 'app-agregar-plato',
  templateUrl: './agregar-plato.component.html',
  styleUrls: ['./agregar-plato.component.scss'],
  imports: [
    IonButton,
    IonInput,
    IonCard,
    IonTextarea,
    IonIcon,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class AgregarPlatoComponent {
  form: FormGroup;
  cerrarForm = output<void>();
  fotosPlato: Foto[];

  storageService = inject(StorageService);

  constructor() {
    addIcons({ closeOutline, cameraOutline });

    this.fotosPlato = [
      { urlFoto: undefined },
      { urlFoto: undefined },
      { urlFoto: undefined },
    ];

    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z][a-zA-Z ]*$'),
      ]),
      descripcion: new FormControl('', [Validators.required]),
      tiempoElaboracion: new FormControl('', [
        Validators.required,
        Validators.pattern('^[0-9]*$'),
      ]),
      precio: new FormControl('', [
        Validators.required,
        Validators.pattern('^[0-9]+(.[0-9]{1,2})?$'),
      ]),
    });
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }

  get descripcion(): string {
    return this.form.get('descripcion')?.value.trim();
  }

  get tiempoElaboracion(): string {
    return this.form.get('tiempoElaboracion')?.value.trim();
  }

  get precio(): number {
    return Number(this.form.get('precio')?.value);
  }

  todasFotosTomadas(): boolean {
    for (const foto of this.fotosPlato) {
      if (!foto.urlFoto) {
        return false;
      }
    }
    return true;
  }

  cancelar() {
    this.cerrarForm.emit();
  }

  async agregarPlato() {
    const error = await this.subirFotos();
    if (error) {
      // mostrar un mensaje
    }
    this.cerrarForm.emit();
  }

  async tomarFoto(index: number) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });

    this.fotosPlato[index].urlFoto = image.webPath;
    this.fotosPlato[index].formato = image.format;
  }

  async subirFotos() {
    for (let i = 0; i < this.fotosPlato.length; i++) {
      const foto = this.fotosPlato[i];
      const res = await fetch(foto.urlFoto!);
      const blob = await res.blob();
      const error = await this.storageService.guardarImagen(
        blob,
        `${this.nombre}-${i}`,
        foto.formato!,
        'prueba' // cambiar el bucket
      );
      if (error) return error;
    }

    return null;
  }
}
