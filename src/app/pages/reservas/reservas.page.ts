import { Component, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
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

@Component({
  selector: 'app-reserva',
  templateUrl: './reservas.page.html',
  styleUrls: ['./reservas.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, IonicModule, ReactiveFormsModule, SpinnerComponent],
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
      // Formato HH:MM
      this.horaOpciones.push(`${h.toString().padStart(2, '0')}:00`);
    }
  }

  // Se puede obtener el valor directamente del form.value
  get comensales(): number {
    return Number(this.form.get('comensales')?.value);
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

      // Usamos los valores del formulario
      const { fecha, hora, comensales } = this.form.value;

      const nuevaReserva = {
        id_usuario: userId!,
        fecha: this.combinarFechaYHora(fecha, hora).toISOString(),
        confirmada: null!, // Asumiendo que null! es requerido por tu modelo de DB
        id_mesa: null,
        cant_comensales: comensales as number,
      };

      const { error } = await this.dbService.insertarReserva(nuevaReserva);

      this.mostrarSpinner = false;

      if (error) {
        this.reservaFallida = true;
        this.msjReservaFallida = 'No se pudo solicitar la reserva';
        // Resetear solo la hora para intentar de nuevo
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
      this.msjReservaFallida = 'Ocurrió un error inesperado al reservar.';
      this.form.get('hora')?.setValue('');
    }
  }

  // Recibe la fecha y la hora como parámetros para ser más reusable
  combinarFechaYHora(fecha: string, hora: string): Date {
    return new Date(`${fecha}T${hora}`);
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
