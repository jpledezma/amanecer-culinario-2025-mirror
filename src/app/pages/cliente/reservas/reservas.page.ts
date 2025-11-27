import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Router } from '@angular/router';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { AuthService } from 'src/app/services/auth';
import { UiService } from 'src/app/services/ui';
import { DbService } from 'src/app/services/db';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import {
  IonContent,
  IonSelect,
  IonCard,
  IonSelectOption,
  IonButton,
  IonInput,
} from '@ionic/angular/standalone';
import { PushNotificationsService } from 'src/app/services/push-notifications';

@Component({
  selector: 'app-reserva-cliente',
  templateUrl: './reservas.page.html',
  styleUrls: ['./reservas.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    IonButton,
    IonCard,
    IonSelect,
    IonContent,
    IonInput,
    CommonModule,
    ReactiveFormsModule,
    SpinnerComponent,
    IonSelectOption,
  ],
})
export class ReservasClientePage implements OnInit {
  authService = inject(AuthService);
  uiService = inject(UiService);
  dbService = inject(DbService);
  router = inject(Router);
  pushNotifications = inject(PushNotificationsService);

  form: FormGroup;
  minFecha: string = '';
  horaOpciones: string[] = [];

  mostrarSpinner = false;
  msjReservaFallida = '';

  constructor() {
    const hoy = new Date();
    hoy.setDate(hoy.getDate() + 1);
    this.minFecha = hoy.toISOString().split('T')[0];

    this.generarHorasDisponibles();

    this.form = new FormGroup({
      fecha: new FormControl('', [Validators.required]),
      hora: new FormControl('', [Validators.required]),
      comensales: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(1),
        Validators.max(20),
      ]),
    });
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    const { data } = await this.dbService.traerReservasPorUsuario(
      this.authService.userDB()?.id || ''
    );
    this.mostrarSpinner = false;

    if (data && data.length > 0) {
      this.uiService.mostrarToast('Ya tienes una reserva pendiente o aprobada');
      this.navegar('/');
    }
  }

  generarHorasDisponibles() {
    this.horaOpciones = [];
    for (let h = 8; h <= 23; h++) {
      this.horaOpciones.push(`${h.toString().padStart(2, '0')}:00`);
    }
  }

  get comensales(): number {
    return Number(this.form.get('comensales')?.value);
  }

  get fecha(): string {
    return this.form.get('fecha')?.value;
  }

  get hora(): string {
    return this.form.get('hora')?.value;
  }

  async crearReserva() {
    const fechaElegida = new Date(`${this.fecha} ${this.hora}`).toISOString();
    this.mostrarSpinner = true;
    const error = await this.dbService.crearReserva(
      this.authService.userDB()?.id || '',
      fechaElegida,
      this.comensales
    );
    this.mostrarSpinner = false;

    if (error) {
      this.uiService.mostrarToast('No se pudo hacer la reserva', 'error');
      return;
    }

    this.enviarNotificaciones();

    this.uiService.mostrarToast(
      'Se hizo el pedido de reserva. Recibirá un correo electrónico cuando sea confirmada o rechazada.',
      'exito'
    );
    this.navegar('/');
  }

  async enviarNotificaciones() {
    const { data, error } = await this.dbService.buscarTokensSupervisores();
    if (error || !data) return;

    for (const supervisor of data) {
      if (!supervisor.token_push) {
        continue;
      }
      this.pushNotifications.enviarNotificacion({
        titulo: 'Nueva reserva pendiente',
        cuerpo: `Hay una reserva esperando confirmación`,
        tokenDispositivo: supervisor.token_push,
      });
    }
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
