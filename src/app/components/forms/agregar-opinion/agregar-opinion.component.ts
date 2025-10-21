import { Component, inject, Output, EventEmitter, OnInit } from '@angular/core';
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

  preguntas = [
    { key: 'limpieza', texto: '¿Qué tan limpia te pareció el restaurante?' },
    { key: 'atencion', texto: '¿Cómo calificarías la atención del personal?' },
    { key: 'precio', texto: '¿Qué tan justo te pareció el precio?' },
    { key: 'satisfaccion', texto: '¿Qué tan satisfecho estás en general?' },
  ];

  valores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  puntuaciones: { [key: string]: number } = {};
  preguntaActual = 0;

  @Output() cerrarForm = new EventEmitter<void>();

  db = inject(DbService);
  auth = inject(AuthService);

  constructor() {
    addIcons({ personAdd });
    this.form = new FormGroup({
      opinion: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Zá-źÁ-ŹñÑ .,!?]*$'),
        Validators.minLength(10),
        Validators.maxLength(200),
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

  seleccionarValor(preguntaKey: string, valor: number) {
    this.puntuaciones[preguntaKey] = valor;
  }

  get puntuacionesCompletas(): boolean {
    return this.preguntas.every((p) => this.puntuaciones[p.key] !== undefined);
  }

  preguntaSiguiente() {
    if (this.preguntaActual < this.preguntas.length - 1) this.preguntaActual++;
  }

  preguntaAnterior() {
    if (this.preguntaActual > 0) this.preguntaActual--;
  }

  async registrarOpinion() {
    if (this.form.invalid || !this.puntuacionesCompletas) return;
    if (!this.auth.userDB()) {
      console.error('usuario no cargado aún');
      return;
    }

    this.mostrarSpinner = true;

    try {
      const opinionData = {
        nombre: this.auth.userDB()!.nombre,
        apellido: this.auth.userDB()!.apellido,
        ...this.form.value,
        puntuaciones: this.puntuaciones,
      };

      await this.db.agregarOpinion(opinionData);
      this.form.reset();
      this.puntuaciones = {};
      this.preguntaActual = 0;
    } catch (err) {
      console.error('Error agregando opinión:', err);
    } finally {
      this.mostrarSpinner = false;
      this.cerrarForm.emit();
    }
  }
}
