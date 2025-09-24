import { Component, inject, OnDestroy } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  IonAccordion,
  IonAccordionGroup,
  IonList,
  IonItem,
  IonRadio,
  IonRadioGroup,
  IonInput,
  IonButton,
  IonCard,
  IonLabel,
  IonIcon,
  IonInputPasswordToggle,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAdd } from 'ionicons/icons';
import { StorageService } from 'src/app/services/storage';
import { DbService } from 'src/app/services/db';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-agregar-empleado',
  templateUrl: './agregar-empleado.component.html',
  styleUrls: ['./agregar-empleado.component.scss', '../formularios.scss'],
  imports: [
    IonAccordion,
    IonAccordionGroup,
    IonList,
    IonItem,
    IonRadio,
    IonRadioGroup,
    IonLabel,
    IonButton,
    IonInput,
    IonCard,
    IonInputPasswordToggle,
    IonIcon,
    FormsModule,
    ReactiveFormsModule,
    SpinnerComponent,
  ],
})
export class AgregarEmpleadoComponent implements OnDestroy {
  form: FormGroup;

  comunicacionService = inject(ComunicacionComponentesService);
  storageService = inject(StorageService);
  dbService = inject(DbService);
  uiService = inject(UiService);

  mostrarSpinner = false;
  cargoSeleccionado = '';
  cargos = [
    { nombre: 'Bartender', perfil: 'bartender' },
    { nombre: 'Cocinero', perfil: 'cocinero' },
    { nombre: 'Maître', perfil: 'maitre' },
    { nombre: 'Mozo', perfil: 'mozo' },
  ];

  constructor() {
    addIcons({ personAdd });
    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      edad: new FormControl('', [
        Validators.required,
        Validators.min(18),
        Validators.max(99),
      ]),
      dni: new FormControl('', [
        Validators.required,
        Validators.min(1_000_000),
        Validators.max(99_999_999),
      ]),
      correo: new FormControl('', [Validators.required, Validators.email]),
      contraseña: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
      ]),
    });
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }

  get apellido(): string {
    return this.form.get('apellido')?.value.trim();
  }

  get correo(): string {
    return this.form.get('correo')?.value.trim();
  }

  get edad(): number {
    return Number(this.form.get('edad')?.value);
  }

  get dni(): number {
    return Number(this.form.get('dni')?.value);
  }

  get contraseña(): string {
    return this.form.get('contraseña')?.value;
  }

  seleccionarCargo(event: Event) {
    const target = event.target as HTMLInputElement;
    const valor = target.value;
    this.cargoSeleccionado = valor;
  }

  ngOnDestroy(): void {
    this.comunicacionService.setFormEmpleadoAbierto(false);
  }

  registrarEmpleado() {
    this.mostrarSpinner = true;

    // logica acá

    this.mostrarSpinner = false;
    this.comunicacionService.setFormEmpleadoAbierto(false);
  }
}
