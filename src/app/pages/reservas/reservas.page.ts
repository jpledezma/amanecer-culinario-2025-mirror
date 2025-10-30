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
    for (let h = 8; h <= 22; h++) {
      this.horaOpciones.push(`${h.toString().padStart(2, '0')}:00`);
      if (h !== 22)
        this.horaOpciones.push(`${h.toString().padStart(2, '0')}:30`);
    }
  }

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

      const nuevaReserva = {
        id_usuario: userId!,
        fecha: this.combinarFechaYHora().toISOString(),
        confirmada: null!,
        id_mesa: null,
        cant_comensales: this.comensales,
      };

      const { error } = await this.dbService.insertarReserva(nuevaReserva);

      this.mostrarSpinner = false;

      if (error) {
        this.reservaFallida = true;
        this.msjReservaFallida = 'No se pudo crear la reserva';
        this.form.get('hora')?.setValue('');
        return;
      }

      this.uiService.mostrarToast('Reserva creada correctamente', 'exito');
      this.form.reset();
      this.navegar('cliente/inicio');
    } catch (err) {
      this.mostrarSpinner = false;
      this.reservaFallida = true;
      this.form.get('hora')?.setValue('');
    }
  }

  combinarFechaYHora(): Date {
    const fecha = this.form.get('fecha')?.value;
    const hora = this.form.get('hora')?.value;
    return new Date(`${fecha}T${hora}`);
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
