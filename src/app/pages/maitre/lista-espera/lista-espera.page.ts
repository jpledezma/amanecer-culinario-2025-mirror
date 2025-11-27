import { Component, OnInit, inject } from '@angular/core';
import { DbService } from 'src/app/services/db';
import { CommonModule } from '@angular/common';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { RefresherCustomEvent } from '@ionic/core';
import { Mesa } from 'src/app/interfaces/mesa';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import {
  IonHeader,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonText,
  IonButton,
  IonModal,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonRefresherContent,
  IonCardTitle,
  IonRefresher,
} from '@ionic/angular/standalone';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';

@Component({
  selector: 'app-lista-espera',
  templateUrl: './lista-espera.page.html',
  styleUrls: ['./lista-espera.page.scss'],
  standalone: true,
  imports: [
    IonRefresher,
    IonCardTitle,
    IonRefresherContent,
    IonList,
    IonLabel,
    IonItem,
    IonContent,
    IonTitle,
    IonToolbar,
    IonModal,
    IonButton,
    IonText,
    IonCardContent,
    IonCardHeader,
    IonCard,
    IonHeader,
    CommonModule,
    SpinnerComponent,
  ],
})
export class ListaEsperaComponent implements OnInit {
  private db = inject(DbService);
  ui = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  listaEspera: any[];
  mesasLibres: Mesa[];

  mostrarSpinner = false;
  modalMesasAbierto = false;
  clienteSeleccionado: any = null;

  constructor() {
    this.listaEspera = [];
    this.mesasLibres = [];
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarListaEspera();
    this.cargarMesas();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarListaEspera();
    this.cargarMesas();
    event.target.complete();
  }

  async recargarMesas() {
    this.mostrarSpinner = true;
    await this.cargarMesas();
    this.mostrarSpinner = false;
  }

  abrirModalMesas(cliente: any) {
    this.modalMesasAbierto = true;
    this.clienteSeleccionado = cliente;
  }

  cerrarModalMesas() {
    this.modalMesasAbierto = false;
    this.clienteSeleccionado = null;
  }

  async cargarListaEspera() {
    const { data, error } = await this.db.traerListaEspera();
    if (error) {
      this.ui.mostrarToast(
        'No se puede ver la lista de espera. Ocurrió un error inesperado',
        'error'
      );
      return;
    }

    this.listaEspera = data || [];
  }

  async cargarMesas() {
    const [{ data: mesas }, { data: mesasReservadas }] = await Promise.all([
      this.db.traerMesas(),
      this.db.buscarMesasReservadas(),
    ]);

    if (!mesas || !mesasReservadas) {
      this.ui.mostrarToast('No se pudieron obtener las mesas', 'error');
      return;
    }

    const idsMesasReservadas = mesasReservadas.map((mesa) => mesa.id_mesa);

    this.mesasLibres = mesas.filter(
      (mesa) =>
        mesa.ocupada === false &&
        mesa.usuario_asignado === null &&
        !idsMesasReservadas.includes(mesa.id!)
    );
  }

  async asignarMesa(mesa: Mesa) {
    const nombre = this.clienteSeleccionado.usuario.nombre;
    const apellido = this.clienteSeleccionado.usuario.apellido;
    const confirmacion = await this.ui.mostrarActionSheetAceptarCancelar(
      `¿Desea asignar esta mesa a ${nombre} ${apellido}`,
      'success'
    );

    if (confirmacion !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const respuesta = await this.db.asignarMesa(
      this.clienteSeleccionado.usuario_id,
      mesa.numero
    );

    if (respuesta.listaError || respuesta.mesaError || respuesta.usuarioError) {
      this.ui.mostrarToast(
        'Ocurrió un error. No se pudo asignar la mesa',
        'error'
      );
      this.mostrarSpinner = false;
      return;
    }

    await this.cargarListaEspera();
    await this.cargarMesas();
    this.mostrarSpinner = false;
    this.enviarNotificacion(
      this.clienteSeleccionado.usuario.token_push,
      mesa.numero
    );
    this.ui.mostrarToast('La mesa se asignó correctamente', 'exito');
    this.cerrarModalMesas();
  }

  enviarNotificacion(token: string, numeroMesa: number) {
    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: token,
      titulo: 'Mesa asignada',
      cuerpo: 'Se te asignó la mesa N° ' + numeroMesa,
      data: { tipo: TipoNotificacion.ClienteAsignadoAMesa },
    });
  }
}
