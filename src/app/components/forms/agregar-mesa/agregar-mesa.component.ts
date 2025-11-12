import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { FormGroup } from '@angular/forms';
import { StorageService } from 'src/app/services/storage';
import { Foto } from 'src/app/interfaces/foto';
import { Mesa } from 'src/app/interfaces/mesa';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons';
import { FormsModule } from '@angular/forms';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-agregar-mesa',
  templateUrl: './agregar-mesa.component.html',
  styleUrls: ['./agregar-mesa.component.scss', '../formularios.scss'],
  imports: [
    IonicModule,
    SpinnerComponent,
    ReactiveFormsModule,
    CommonModule,
    FormsModule,
  ],
})
export class AgregarMesaComponent implements OnInit {
  dbService = inject(DbService);
  storageService = inject(StorageService);
  comunicacionService = inject(ComunicacionComponentesService);
  ui = inject(UiService);

  mostrarSpinner: any;
  fotoMesa: Foto = {};
  form: FormGroup;

  constructor() {
    addIcons({ cameraOutline });

    this.form = new FormGroup({
      cantidadComensales: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(10),
      ]),
      numeroMesa: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(20),
      ]),
      tipoMesa: new FormControl('normal', Validators.required),
    });
  }

  get cantidadComensales(): number {
    return this.form.get('cantidadComensales')?.value;
  }
  get numeroMesa(): number {
    return this.form.get('numeroMesa')?.value;
  }
  get tipoMesa(): string {
    return this.form.get('tipoMesa')?.value;
  }

  ngOnInit() {}

  ngOnDestroy(): void {
    this.comunicacionService.setFormMesa(false);
  }

  async tomarFoto() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });

    this.fotoMesa.urlFoto = image.webPath;
    this.fotoMesa.formato = image.format;
  }

  async agregarMesa() {
    this.mostrarSpinner = true;

    const { error: errorStorage, url } = await this.subirFoto();
    if (errorStorage) {
      this.ui.mostrarToast('No se pudieron subir las fotos', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const mesa: Mesa = {
      numero: Number(this.numeroMesa),
      tipo: this.tipoMesa,
      cantidad_comensales: Number(this.cantidadComensales),
      url_foto: url || '',
      usuario_asignado: null,
      ocupada: false,
      fecha_reserva: null,
      id_cliente_reserva: null,
    };

    const errorDb = await this.dbService.agregarMesa(mesa);

    this.mostrarSpinner = false;

    if (errorDb) {
      this.ui.mostrarToast('No se pudo cargar la mesa', 'error');
      return;
    }

    this.ui.mostrarToast('La mesa se agregó correctamente');

    this.comunicacionService.setFormMesa(false);
  }

  async subirFoto() {
    if (!this.fotoMesa.urlFoto) {
      return { error: 'no hay foto' };
    }

    const res = await fetch(this.fotoMesa.urlFoto);
    const blob = await res.blob();
    const { error, url } = await this.storageService.guardarImagen(
      blob,
      `Mesa-${this.numeroMesa}`,
      this.fotoMesa.formato!,
      'productos/mesas'
    );

    return { error, url };
  }
}
