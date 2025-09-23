import { Component, inject, Output, EventEmitter, effect } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
  FormsModule
} from '@angular/forms';
import {
  IonCard,
  IonInput,
  IonButton,
  IonIcon,
  IonSpinner, IonItem } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { personAdd } from 'ionicons/icons';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-agregar-opinion',
  templateUrl: './agregar-opinion.component.html',
  styleUrls: ['./agregar-opinion.component.scss'],
  standalone: true,
  imports: [ 
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonCard,
    IonInput,
    IonButton,
    IonIcon,
    IonSpinner,
  ]
})
export class AgregarOpinionComponent {
  form: FormGroup;
  mostrarSpinner = false;

  @Output() cerrarForm = new EventEmitter<void>();

  db = inject(DbService);
  auth = inject(AuthService);

  usuario: any = null;
  cargandoUsuario = true;

  constructor() {
    addIcons({ personAdd });
    this.form = new FormGroup({
      opinion: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ ]*$'),
        Validators.minLength(10),
        Validators.maxLength(40)
      ]),
      estrellas: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(5)
      ])
    });

    
    effect(() => {
      const u = this.auth.userDB();
      if (u) {
        this.usuario = u;
        this.cargandoUsuario = false;
      }
    });
  }

  async registrarOpinion() {
    if (this.form.invalid) return;
    if (!this.usuario) {
      console.error('Usuario no cargado aún');
      return;
    }

    this.mostrarSpinner = true;

    try {
      const opinionData = {
        nombre: this.usuario.nombre,
        apellido: this.usuario.apellido,
        ...this.form.value // opinión y estrellas
      };

      await this.db.agregarOpinion(opinionData);
      this.form.reset();
    } catch (err) {
      console.error('Error agregando opinión:', err);
    } finally {
      this.mostrarSpinner = false;
      this.cerrarForm.emit();
    }
  }

}
