import { Component, inject, ViewEncapsulation } from '@angular/core';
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

@Component({
  selector: 'app-reserva',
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
export class ReservasPage {
  authService = inject(AuthService);
  uiService = inject(UiService);
  dbService = inject(DbService);
  router = inject(Router);

  form: FormGroup;
  minFecha: string = '';
  horaOpciones: string[] = [];

  mostrarSpinner = false;
  reservaFallida = false;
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

  generarHorasDisponibles() {
    this.horaOpciones = [];
    for (let h = 8; h <= 23; h++) {
      this.horaOpciones.push(`${h.toString().padStart(2, '0')}:00`);
    }
  }

  get comensales(): number {
    return Number(this.form.get('comensales')?.value);
  }

  // 💡 Construye la fecha EXACTA en horario de Buenos Aires (sin UTC)
  combinarFechaYHora(): Date {
    const fecha = this.form.get('fecha')?.value; // "2025-11-12"
    const hora = this.form.get('hora')?.value; // "20:00"

    const [year, month, day] = fecha.split('-').map(Number);
    const [hours, minutes] = hora.split(':').map(Number);

    // Crea fecha en hora local (BA) sin conversión a UTC
    return new Date(year, month - 1, day, hours, minutes, 0);
  }

  async crearReserva() {
    this.reservaFallida = false;
    this.mostrarSpinner = true;

    try {
      const userId = this.authService.userId;
      if (!userId) {
        this.mostrarSpinner = false;
        this.uiService.mostrarToast(
          'Debes iniciar sesión para reservar',
          'error'
        );
        return;
      }

      // 🕙 Formateo EXACTO Buenos Aires → formato ISO
      const fechaBA = this.combinarFechaYHora()
        .toLocaleString('sv-SE', {
          timeZone: 'America/Argentina/Buenos_Aires',
        })
        .replace(' ', 'T'); // deja YYYY-MM-DDTHH:mm:ss

      const nuevaReserva = {
        id_usuario: userId!,
        fecha: fechaBA,
        confirmada: null!,
        id_mesa: null,
        cant_comensales: this.comensales,
      };

      const { error } = await this.dbService.insertarReserva(nuevaReserva);

      this.mostrarSpinner = false;

      if (error) {
        this.reservaFallida = true;
        this.msjReservaFallida = 'No se pudo solicitar la reserva';
        this.form.get('hora')?.setValue('');
        return;
      }

      this.uiService.mostrarToast(
        'Reserva solicitada, en espera de confirmación',
        'exito'
      );
      this.form.reset();
      this.navegar('cliente/inicio');
    } catch (err) {
      this.mostrarSpinner = false;
      this.reservaFallida = true;
      this.form.get('hora')?.setValue('');
    }
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
