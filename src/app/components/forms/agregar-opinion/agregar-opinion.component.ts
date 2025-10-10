import {
  Component,
  inject,
  Output,
  EventEmitter,
  effect,
  OnInit,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import {
  IonCard,
  IonInput,
  IonButton,
  IonIcon,
  IonSpinner,
  IonItem,
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import { personAdd } from 'ionicons/icons';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-agregar-opinion',
  templateUrl: './agregar-opinion.component.html',
  styleUrls: ['./agregar-opinion.component.scss', '../formularios.scss'],
  standalone: true,
  imports: [
    IonItem,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonCard,
    IonInput,
    IonButton,
    IonIcon,
    IonSpinner,
  ],
})
export class AgregarOpinionComponent implements OnInit {
  form: FormGroup;
  mostrarSpinner = false;

  @Output() cerrarForm = new EventEmitter<void>();

  db = inject(DbService);
  auth = inject(AuthService);

  constructor() {
    addIcons({ personAdd });
    this.form = new FormGroup({
      opinion: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Zá-źÁ-ŹñÑ ]*$'),
        Validators.minLength(10),
        Validators.maxLength(40),
      ]),
      estrellas: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(5),
      ]),
    });
  }
  ngOnInit(): void {
    console.log(this.auth.checkSession());
  }

  async registrarOpinion() {
    if (this.form.invalid) return;
    if (!this.auth.userDB()) {
      console.error('usuario no cargado aún');
      console.log(this.auth.userDB());

      return;
    }

    this.mostrarSpinner = true;

    try {
      const opinionData = {
        nombre: this.auth.userDB()!.nombre,
        apellido: this.auth.userDB()!.apellido,
        ...this.form.value, // opinión y estrellas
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
