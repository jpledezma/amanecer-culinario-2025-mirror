import { Component, inject, OnDestroy } from '@angular/core';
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
  ActionSheetController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cameraOutline, restaurantOutline, add } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { StorageService } from 'src/app/services/storage';
import { DbService } from 'src/app/services/db';
import { Plato } from 'src/app/interfaces/plato';
import { Foto } from 'src/app/interfaces/foto';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-agregar-plato',
  templateUrl: './agregar-plato.component.html',
  styleUrls: ['./agregar-plato.component.scss', '../formularios.scss'],
  imports: [
    IonButton,
    IonInput,
    IonCard,
    IonTextarea,
    IonIcon,
    FormsModule,
    ReactiveFormsModule,
    SpinnerComponent,
  ],
})
export class AgregarPlatoComponent implements OnDestroy {
  form: FormGroup;
  fotosPlato: Foto[];

  comunicacionService = inject(ComunicacionComponentesService);
  storageService = inject(StorageService);
  actionSheetCtrl = inject(ActionSheetController);
  dbService = inject(DbService);
  uiService = inject(UiService);

  mostrarSpinner = false;

  constructor() {
    addIcons({ cameraOutline, restaurantOutline, add });

    this.fotosPlato = [
      { urlFoto: undefined },
      { urlFoto: undefined },
      { urlFoto: undefined },
    ];

    this.form = new FormGroup({
      nombre: new FormControl('', [Validators.required]),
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

  get tiempoElaboracion(): number {
    return Number(this.form.get('tiempoElaboracion')?.value);
  }

  get precio(): number {
    return Number(this.form.get('precio')?.value);
  }

  get todasFotosTomadas(): boolean {
    for (const foto of this.fotosPlato) {
      if (!foto.urlFoto) {
        return false;
      }
    }
    return true;
  }

  // Controladores de componentes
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

  // Métodos
  ngOnDestroy(): void {
    this.comunicacionService.setFormPlatoAbierto(false);
  }

  async tomarFoto(index: number, origen: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: origen,
    });

    this.fotosPlato[index].urlFoto = image.webPath;
    this.fotosPlato[index].formato = image.format;
  }

  async subirFotos(): Promise<{ error?: any; urls?: string[] }> {
    const urls: string[] = [];
    for (let i = 0; i < this.fotosPlato.length; i++) {
      const foto = this.fotosPlato[i];
      const res = await fetch(foto.urlFoto!);
      const blob = await res.blob();
      const { error, url } = await this.storageService.guardarImagen(
        blob,
        `${this.nombre}-${i}`,
        foto.formato!,
        'productos/platos'
      );

      if (error) {
        return { error: error };
      }
      urls.push(url!);
    }

    return { urls: urls };
  }

  async agregarPlato() {
    this.mostrarSpinner = true;

    const { data, error: errorBusqueda } =
      await this.dbService.buscarPlatoPorNombre(this.nombre);

    if (errorBusqueda) {
      this.uiService.mostrarToast('Ocurrió un error inesperado', 'error');
      this.mostrarSpinner = false;
      return;
    }

    if (data?.length > 0) {
      this.uiService.mostrarToast('El plato ya está registrado', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { error: errorStorage, urls } = await this.subirFotos();
    if (errorStorage) {
      this.uiService.mostrarToast('No se pudieron subir las fotos', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const plato: Plato = {
      nombre: this.nombre,
      descripcion: this.descripcion,
      tiempo_elaboracion: this.tiempoElaboracion,
      precio: this.precio,
      url_fotos: JSON.stringify(urls),
    };

    const errorDb = await this.dbService.agregarPlato(plato);

    this.mostrarSpinner = false;

    if (errorDb) {
      this.uiService.mostrarToast('No se pudo cargar el plato', 'error');
      return;
    }

    this.uiService.mostrarToast('El plato se agregó correctamente');

    this.comunicacionService.setFormPlatoAbierto(false);
  }
}
