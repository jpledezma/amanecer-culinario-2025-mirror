import { Component, inject, OnDestroy } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import {
  ActionSheetController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cameraOutline, wineOutline, add } from 'ionicons/icons';
import { DbService } from 'src/app/services/db';
import { StorageService } from 'src/app/services/storage';
import { Foto } from 'src/app/interfaces/foto';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Bebida } from 'src/app/interfaces/bebida';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-agregar-bebida',
  templateUrl: './agregar-bebida.component.html',
  styleUrls: ['./agregar-bebida.component.scss', '../formularios.scss'],
  imports: [IonicModule, FormsModule, ReactiveFormsModule, SpinnerComponent],
})
export class AgregarBebidaComponent implements OnDestroy {
  form: FormGroup;
  fotosBebida: Foto[];
  mostrarSpinner = false;

  comunicacionService = inject(ComunicacionComponentesService);
  storageService = inject(StorageService);
  actionSheetCtrl = inject(ActionSheetController);
  toastCtrl = inject(ToastController);
  dbService = inject(DbService);

  constructor() {
    addIcons({ cameraOutline, wineOutline, add });

    this.fotosBebida = [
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
    for (const foto of this.fotosBebida) {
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

  async mostrarToast(mensaje: string, tipo?: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 5000,
      position: 'top',
      swipeGesture: 'vertical',
      cssClass: tipo === 'error' ? '' : '',
    });

    await toast.present();
  }

  // Métodos
  ngOnDestroy(): void {
    this.comunicacionService.setFormBebidaAbierto(false);
  }

  async tomarFoto(index: number, origen: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: origen,
    });

    this.fotosBebida[index].urlFoto = image.webPath;
    this.fotosBebida[index].formato = image.format;
  }

  async subirFotos(): Promise<{ error?: any; urls?: string[] }> {
    const urls: string[] = [];
    for (let i = 0; i < this.fotosBebida.length; i++) {
      const foto = this.fotosBebida[i];
      const res = await fetch(foto.urlFoto!);
      const blob = await res.blob();
      const { error, url } = await this.storageService.guardarImagen(
        blob,
        `${this.nombre}-${i}`,
        foto.formato!,
        'productos/bebidas'
      );

      if (error) {
        return { error: error };
      }
      urls.push(url!);
    }

    return { urls: urls };
  }

  async agregarBebida() {
    this.mostrarSpinner = true;

    const { data, error: errorBusqueda } =
      await this.dbService.buscarBebidaPorNombre(this.nombre);

    if (errorBusqueda) {
      this.mostrarToast('Ocurrió un error inesperado', 'error');
      this.mostrarSpinner = false;
      return;
    }

    if (data?.length > 0) {
      this.mostrarToast('La bebida ya está registrado', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { error: errorStorage, urls } = await this.subirFotos();
    if (errorStorage) {
      this.mostrarToast('No se pudieron subir las fotos', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const bebida: Bebida = {
      nombre: this.nombre,
      descripcion: this.descripcion,
      tiempo_elaboracion: this.tiempoElaboracion,
      precio: this.precio,
      url_fotos: JSON.stringify(urls),
    };

    const errorDb = await this.dbService.agregarBebida(bebida);

    this.mostrarSpinner = false;

    if (errorDb) {
      this.mostrarToast('No se pudo cargar la bebida', 'error');
      return;
    }

    this.mostrarToast('La bebida se agregó correctamente');

    this.comunicacionService.setFormBebidaAbierto(false);
  }
}
