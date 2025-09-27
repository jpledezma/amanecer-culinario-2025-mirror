import { Component, OnInit,inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { IonCard ,ActionSheetController,ToastController,} from "@ionic/angular/standalone";
import { IonicModule } from "@ionic/angular";
import { DbService } from 'src/app/services/db';
import { SpinnerComponent } from "../../spinner/spinner/spinner.component";
import { FormGroup } from '@angular/forms';
import { StorageService } from 'src/app/services/storage';
import { Foto } from 'src/app/interfaces/foto';
import { Mesa } from 'src/app/interfaces/mesa';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-agregar-mesa',
  templateUrl: './agregar-mesa.component.html',
  styleUrls: ['./agregar-mesa.component.scss'],
  imports: [IonicModule, SpinnerComponent,ReactiveFormsModule,CommonModule,FormsModule]
})
export class AgregarMesaComponent  implements OnInit {
  form: FormGroup;
  todasFotosTomadas: any;
  mostrarSpinner: any;
  fotoMesa: Foto[];
  dbService = inject(DbService);
  storageService = inject(StorageService);
  actionSheetCtrl = inject(ActionSheetController);
  comunicacionService = inject(ComunicacionComponentesService);
  toastCtrl = inject(ToastController);
  tipomesa: string = 'normal'
  constructor() { 
    this.fotoMesa = [
      { urlFoto: undefined },
    ];
    this.form = new FormGroup({
      cantidadComensales: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(10),
      ]),
      numerMesa: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(20),
      ]),tipoCliente: new FormControl('normal', Validators.required)
      
    });
  }

   get cantidadComensales(): number {
    return this.form.get('cantidadComensales')?.value.trim();
  }
   get numerMesa(): number {
    return this.form.get('numerMesa')?.value.trim();
  }
  get tipoMesa(): string {
    return this.tipomesa;
  }

  ngOnInit() {}

    ngOnDestroy(): void {
      this.comunicacionService.setFormMesa(false);
    }

  async tomarFoto(index: number, origen: CameraSource) {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: origen,
    });

    this.fotoMesa[index].urlFoto = image.webPath;
    this.fotoMesa[index].formato = image.format;
  }

  async agregarMesa() {
      this.mostrarSpinner = true;
  
      const { data, error: errorBusqueda } =
        await this.dbService.buscarMesaPorNombre(this.numerMesa);
  
      if (errorBusqueda) {
        this.mostrarToast('Ocurrió un error inesperado', 'error');
        this.mostrarSpinner = false;
        return;
      }
  
      if (data?.length > 0) {
        this.mostrarToast('La mesa ya está registrado', 'error');
        this.mostrarSpinner = false;
        return;
      }
  
      const { error: errorStorage, urls } = await this.subirFotos();
      if (errorStorage) {
        this.mostrarToast('No se pudieron subir las fotos', 'error');
        this.mostrarSpinner = false;
        return;
      }
  
      const mesa: Mesa = {
        numero: this.numerMesa,
        tipo: this.tipomesa,
        cantComensales: this.cantidadComensales,
        url_fotos: JSON.stringify(urls),
      };
  
      const errorDb = await this.dbService.agregarMesa(mesa);
  
      this.mostrarSpinner = false;
  
      if (errorDb) {
        this.mostrarToast('No se pudo cargar la mesa', 'error');
        return;
      }
  
      this.mostrarToast('La mesa se agregó correctamente');
  
      this.comunicacionService.setFormMesa(false);
    }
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
          ],
        });
    
        (await actionSheet).present();
      }

  async subirFotos(): Promise<{ error?: any; urls?: string[] }> {
    const urls: string[] = [];
    for (let i = 0; i < this.fotoMesa.length; i++) {
      const foto = this.fotoMesa[i];
      const res = await fetch(foto.urlFoto!);
      const blob = await res.blob();
      const { error, url } = await this.storageService.guardarImagen(
        blob,
        `${this.numerMesa}-${i}`,
        foto.formato!,
        'productos/mesas'
      );

      if (error) {
        return { error: error };
      }
      urls.push(url!);
    }

    return { urls: urls };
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
    
}
