import { Component, output } from '@angular/core';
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
import { closeOutline } from 'ionicons/icons';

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

  constructor() {
    addIcons({ closeOutline });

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

  agregarPlato() {
    this.cerrarForm.emit();
  }

  cancelar() {
    this.cerrarForm.emit();
  }
}
