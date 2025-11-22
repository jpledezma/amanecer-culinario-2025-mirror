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
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonText,
  IonCard,
  IonModal,
  IonTextarea,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { addIcons } from 'ionicons';
import { checkmark, close } from 'ionicons/icons';
import { FormsModule } from '@angular/forms';
import { EmailService } from 'src/app/services/email';
import { Reserva } from 'src/app/interfaces/reserva';
import { Mesa } from 'src/app/interfaces/mesa';

@Component({
  selector: 'app-reservas-admin',
  templateUrl: './reservas.page.html',
  styleUrls: ['./reservas.page.scss'],
  providers: [ModalController],
  standalone: true,
  imports: [
    IonTextarea,
    IonModal,
    IonCard,
    IonText,
    IonCardContent,
    IonCardTitle,
    IonCardHeader,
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
export class ReservasAdminPage implements OnInit {
  dbService = inject(DbService);
  uiService = inject(UiService);
  modalCtrl = inject(ModalController);
  emailService = inject(EmailService);

  mostrarSpinner = false;
  modalRechazoVisible = false;
  mesaAsignacionVisible = false;

  motivoDeRechazo = '';

  reservas: Reserva[] = [];
  reservaSeleccionada: Reserva | null = null;

  mesasCompatibles: Mesa[] = [];
  mesaElegida: Mesa | null = null;

  constructor() {
    addIcons({ close, checkmark });
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarReservas();
    this.mostrarSpinner = false;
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

    this.reservas = data || [];
  }

  async abrirModalRechazo(reserva: Reserva) {
    this.reservaSeleccionada = reserva;
    this.modalRechazoVisible = true;
  }

  cancelarRechazo() {
    this.modalRechazoVisible = false;
    this.motivoDeRechazo = '';
    this.reservaSeleccionada = null;
  }

  async rechazarReserva() {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea rechazar la reserva?',
      'danger'
    );
    if (respuesta !== true) {
      return;
    }

    if (!this.reservaSeleccionada) {
      this.uiService.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    const reserva = this.reservaSeleccionada;
    const motivo = this.motivoDeRechazo;

    this.mostrarSpinner = true;
    this.modalRechazoVisible = false;
    const errorDB = await this.dbService.rechazarReserva(reserva);

    if (errorDB) {
      this.uiService.mostrarToast('No se pudo rechazar la reserva', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { error: errorEmail } =
      await this.emailService.enviarCorreoRechazoReserva(
        reserva,
        motivo,
        reserva.usuario
      );

    if (errorEmail) {
      this.uiService.mostrarToast(
        'Se rechazó la reserva, pero no se pudo enviar el correo electrónico'
      );
    }

    this.uiService.mostrarToast('Reserva rechazada correctamente', 'exito');
    this.cancelarRechazo();
    await this.cargarReservas();
    this.mostrarSpinner = false;
  }

  async aceptarReserva(reserva: Reserva) {
    this.mostrarSpinner = true;
    const error = await this.buscarMesasDisponibles(reserva);
    this.mostrarSpinner = false;

    if (error) {
      this.uiService.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.mesaAsignacionVisible = true;
    this.reservaSeleccionada = reserva;
  }

  async buscarMesasDisponibles(reserva: Reserva) {
    const { data: mesas, error: errorMesas } =
      await this.dbService.traerMesasCompatibles(reserva.cant_comensales);

    const { data: reservasAprobadas, error: errorReservas } =
      await this.dbService.traerReservasAprobadas();

    if (!mesas || !reservasAprobadas || errorMesas || errorReservas) {
      return true;
    }

    const UNA_HORA = 3_600_000;
    const timestampReserva = new Date(reserva.fecha).getTime();
    const reservasSuperpuestas = reservasAprobadas.filter((r) => {
      const timestampReservaAprobada = new Date(r.fecha).getTime();
      return (
        timestampReserva < timestampReservaAprobada + UNA_HORA &&
        timestampReserva > timestampReservaAprobada - UNA_HORA
      );
    });

    const mesasDisponibles = mesas.filter((mesa) => {
      for (const reserva of reservasSuperpuestas) {
        if (reserva.id_mesa === mesa.id) {
          return false;
        }
      }
      return true;
    });

    this.mesasCompatibles = mesasDisponibles;

    return false;
  }

  seleccionarMesa(mesa: Mesa) {
    this.mesaElegida = mesa;
  }

  cancelarAsignacion() {
    this.mesaAsignacionVisible = false;
    this.reservaSeleccionada = null;
    this.mesaElegida = null;
    this.mesasCompatibles = [];
  }

  async confirmarAsignacion() {
    if (!this.reservaSeleccionada || !this.mesaElegida) {
      this.uiService.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Confirmar asignación de esta mesa?',
      'success'
    );

    if (!respuesta) {
      return;
    }

    this.mostrarSpinner = true;

    const reserva = this.reservaSeleccionada;
    const mesa = this.mesaElegida;

    const errorDb = await this.dbService.aprobarReserva(reserva, mesa);

    if (errorDb) {
      this.uiService.mostrarToast('No se pudo asignar la mesa', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { error: errorEmail } =
      await this.emailService.enviarCorreoConfirmacionReserva(
        reserva,
        mesa,
        reserva.usuario
      );

    if (errorEmail) {
      this.uiService.mostrarToast(
        'Se aprobó la reserva, pero no se pudo enviar el correo electrónico'
      );
    }

    this.uiService.mostrarToast('Mesa asignada y reserva confirmada', 'exito');
    this.cancelarAsignacion();
    await this.cargarReservas();
    this.mostrarSpinner = false;
  }
}
