import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonItem,
  IonList,
  IonLabel,
  ModalController,
} from '@ionic/angular/standalone';

import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { addIcons } from 'ionicons';
import { checkmark, close } from 'ionicons/icons';
import { FormsModule } from '@angular/forms';
import { EmailService } from 'src/app/services/email';
import { RechazoModalComponent } from '../../../components/modals/rechazo-modal';

@Component({
  selector: 'app-reservas',
  templateUrl: './reservas.page.html',
  styleUrls: ['./reservas.page.scss'],
  providers: [ModalController],
  standalone: true,
  imports: [
    IonLabel,
    IonList,
    IonItem,
    IonIcon,
    IonToolbar,
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    SpinnerComponent,
    FormsModule,
  ],
})
export class ReservasPage implements OnInit {
  dbService = inject(DbService);
  uiService = inject(UiService);
  modalCtrl = inject(ModalController);
  emailService = inject(EmailService);

  mostrarSpinner = false;
  reservas: any[] = [];

  mesaAsignacionVisible = false;
  mesasCompatibles: any[] = [];
  reservaSeleccionada: any = null;
  mesaElegida: any = null;

  constructor() {
    addIcons({ close, checkmark });
  }

  async ngOnInit() {
    await this.cargarReservas();
  }

  formatearFechaBA(fecha: string) {
    // Convertir "YYYY-MM-DDTHH:mm:ss" en valores reales
    const [datePart, timePart] = fecha.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);

    // Crear fecha como LOCAL sin conversión a UTC
    const fechaLocal = new Date(year, month - 1, day, hour, minute);

    return fechaLocal.toLocaleString('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires',
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarReservas();
    event.target.complete();
  }

  async cargarReservas() {
    const { data, error } = await this.dbService.traerReservasPendientes();

    if (error) {
      this.uiService.mostrarToast(
        'No se pudieron cargar las reservas',
        'error'
      );
      return;
    }

    if (data) {
      this.reservas = [...data]; // ← se formatea sólo al mostrar
    }
  }

  async aceptarReserva(reserva: any) {
    if (reserva.id_mesa) {
      this.mostrarSpinner = true;
      const err = await this.dbService.cambiarEstadoReserva(reserva, true);
      if (err) {
        this.uiService.mostrarToast('No se pudo aceptar la reserva', 'error');
        this.mostrarSpinner = false;
        return;
      }
      await this.cargarReservas();
      this.uiService.mostrarToast('Reserva aceptada', 'exito');
      this.mostrarSpinner = false;
      return;
    }

    this.reservaSeleccionada = reserva;
    const { data, error } = await this.dbService.traerMesasDisponibles(
      reserva.cant_comensales ?? 1
    );

    if (error) {
      this.uiService.mostrarToast('Error al traer mesas disponibles', 'error');
      return;
    }

    this.mesasCompatibles = data || [];
    this.mesaElegida = null;
    this.mesaAsignacionVisible = true;
  }

  seleccionarMesa(mesa: any) {
    this.mesaElegida = mesa;
  }

  async confirmarAsignacion() {
    if (!this.reservaSeleccionada || !this.mesaElegida) return;

    const seguro = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Confirmar asignación de esta mesa?',
      'success'
    );

    if (!seguro) return;

    this.mostrarSpinner = true;

    const idReserva = this.reservaSeleccionada.id;
    const idMesa = this.mesaElegida.id;

    const { error } = await this.dbService.asignarYConfirmarReserva(
      idReserva,
      idMesa,
      this.reservaSeleccionada.id_usuario,
      this.reservaSeleccionada.fecha
    );

    if (error) {
      this.uiService.mostrarToast('No se pudo asignar la mesa', 'error');
      this.mostrarSpinner = false;
      return;
    }

    await this.cargarReservas();
    this.mostrarSpinner = false;
    this.mesaAsignacionVisible = false;

    await this.emailService.enviarCorreoConfirmacionReserva(
      this.reservaSeleccionada,
      this.mesaElegida,
      this.reservaSeleccionada.usuarios
    );

    this.reservaSeleccionada = null;
    this.mesaElegida = null;

    this.uiService.mostrarToast('Mesa asignada y reserva confirmada', 'exito');
  }

  cancelarAsignacion() {
    this.mesaAsignacionVisible = false;
    this.reservaSeleccionada = null;
    this.mesaElegida = null;
  }

  async rechazarReserva(reserva: any, motivo: string) {
    this.mostrarSpinner = true;

    const errorDB = await this.dbService.cambiarEstadoReserva(reserva, false);

    if (errorDB) {
      this.uiService.mostrarToast('No se pudo rechazar la reserva', 'error');
      this.mostrarSpinner = false;
      return;
    }

    await this.emailService.enviarCorreoRechazoReserva(
      reserva,
      motivo,
      reserva.usuarios
    );

    await this.cargarReservas();
    this.uiService.mostrarToast('Reserva rechazada correctamente', 'exito');
    this.mostrarSpinner = false;
  }

  async preguntarAceptar(reserva: any) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea aceptar la reserva?',
      'success'
    );

    if (respuesta === true) {
      this.aceptarReserva(reserva);
    }
  }

  async preguntarRechazar(reserva: any) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea rechazar la reserva?',
      'danger'
    );

    if (respuesta === true) {
      this.abrirMotivoRechazo(reserva);
    }
  }

  async abrirMotivoRechazo(reserva: any) {
    const modal = await this.modalCtrl.create({
      component: RechazoModalComponent,
      initialBreakpoint: 0.5,
      breakpoints: [0, 0.5, 0.9],
      backdropBreakpoint: 0.5,
      cssClass: 'rechazo-reserva-modal',
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();

    if (!data || data.trim() === '') {
      this.uiService.mostrarToast('Debe indicar un motivo', 'error');
      return;
    }

    this.rechazarReserva(reserva, data);
  }
}
