import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonText,
  IonCardTitle,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { Cliente } from 'src/app/interfaces/cliente';
import { addIcons } from 'ionicons';
import { checkmark, close } from 'ionicons/icons';
import { EmailService } from 'src/app/services/email';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonIcon,
    IonToolbar,
    IonContent,
    IonHeader,
    IonTitle,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonText,
    IonCardTitle,
    IonRefresher,
    IonRefresherContent,
    SpinnerComponent,
  ],
})
export class ClientesPage implements OnInit {
  dbService = inject(DbService);
  uiService = inject(UiService);
  emailService = inject(EmailService);
  mostrarSpinner = false;

  clientes: Cliente[];

  constructor() {
    addIcons({ close, checkmark });
    this.clientes = new Array<Cliente>();
  }

  async ngOnInit() {
    await this.cargarClientes();
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarClientes();
    event.target.complete();
  }

  async cargarClientes() {
    const { data, error } = await this.dbService.traerClientes();
    if (error) {
      this.uiService.mostrarToast(
        'No se pudieron cargar los clientes',
        'error'
      );
      return;
    }

    if (data) {
      const clientesPendientes = data.filter(
        (cliente) => cliente.aprobado === null
      );
      this.clientes = new Array<Cliente>(...clientesPendientes);
    }
  }

  async rechazarCliente(cliente: Cliente) {
    this.mostrarSpinner = true;

    const errorDB = await this.dbService.cambiarEstadoCliente(cliente, false);
    if (errorDB) {
      this.uiService.mostrarToast('No se pudo rechazar al cliente', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { error: errorEmail } = await this.emailService.enviarEmailRechazado(
      cliente
    );

    if (errorEmail) {
      this.uiService.mostrarToast(
        'Se rechazó al cliente pero falló el envío de correo electrónico'
      );
      return;
    }

    await this.cargarClientes();

    this.uiService.mostrarToast('Se rechazó al cliente', 'exito');
    this.mostrarSpinner = false;
  }

  async aprobarCliente(cliente: Cliente) {
    this.mostrarSpinner = true;

    const errorDB = await this.dbService.cambiarEstadoCliente(cliente, true);
    if (errorDB) {
      this.uiService.mostrarToast('No se pudo aceptar al cliente', 'error');
      this.mostrarSpinner = false;
      return;
    }

    const { error: errorEmail } = await this.emailService.enviarEmailAprobado(
      cliente
    );

    if (errorEmail) {
      this.uiService.mostrarToast(
        'Se aceptó al cliente pero falló el envío de correo electrónico'
      );
      return;
    }

    await this.cargarClientes();

    this.uiService.mostrarToast('Se aceptó al cliente', 'exito');
    this.mostrarSpinner = false;
  }

  async preguntarRechazar(cliente: Cliente) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea rechazar al cliente?',
      'danger'
    );

    if (respuesta === true) {
      this.rechazarCliente(cliente);
    }
  }

  async preguntarAprobar(cliente: Cliente) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea aprobar al cliente?',
      'success'
    );

    if (respuesta === true) {
      this.aprobarCliente(cliente);
    }
  }
}
