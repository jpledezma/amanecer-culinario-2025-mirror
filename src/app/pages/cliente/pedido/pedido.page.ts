import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { UiService } from 'src/app/services/ui';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonToggle,
  IonItem,
  IonLabel,
  IonListHeader,
  IonList,
  ToggleCustomEvent,
  IonText,
  IonIcon,
} from '@ionic/angular/standalone';
import { checkmark, close } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { Pedido } from 'src/app/interfaces/pedido';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import {
  ClienteStateService,
  EstadoCliente,
} from 'src/app/services/cliente-state';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';

@Component({
  selector: 'app-pedido',
  templateUrl: './pedido.page.html',
  styleUrls: ['./pedido.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonText,
    IonList,
    IonListHeader,
    IonLabel,
    IonItem,
    IonToggle,
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonRefresher,
    IonRefresherContent,
    SpinnerComponent,
  ],
})
export class PedidoPage implements OnInit {
  private ui = inject(UiService);
  private db = inject(DbService);
  private auth = inject(AuthService);
  private clientState = inject(ClienteStateService);
  private pushNotifications = inject(PushNotificationsService);
  private router = inject(Router);

  pedidoActual?: Pedido;
  estadoCliente: EstadoCliente = 'mesa-ocupada';
  mostrarDetallePedido = false;
  mostrarSpinner = false;

  constructor() {
    addIcons({ checkmark, close });
    this.clientState.getEstado().subscribe((estado) => {
      this.estadoCliente = estado;
    });
  }

  toggleDetalle(event: ToggleCustomEvent) {
    this.mostrarDetallePedido = event.target.checked;
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedido();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarPedido();
    event.target.complete();
  }

  async cargarPedido() {
    const idUsuario = this.auth.userDB()?.id;
    if (!idUsuario) {
      this.ui.mostrarToast(
        'No se pudo leer el pedido actual. Ocurrió un error inesperado',
        'error'
      );
      this.router.navigateByUrl('/');
      return;
    }

    const { data, error } = await this.db.traerPedidosUsuario(idUsuario);

    if (!data || error) {
      this.ui.mostrarToast(
        'No se pudo leer el pedido actual. Ocurrió un error inesperado',
        'error'
      );
      this.router.navigateByUrl('/');
      return;
    }

    this.pedidoActual = data.find(
      (pedido) => pedido.pago_confirmacion !== true
    );
  }

  async confirmarEntrega() {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea confirmar la entrega?',
      'success'
    );
    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.db.confirmarEntregaPedido(this.pedidoActual!.id);
    this.mostrarSpinner = false;

    if (error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
    }
    this.clientState.setEstado('pedido-entregado');
    this.ui.mostrarToast('Se confirmo la recepcion del pedido', 'exito');
    this.router.navigateByUrl('/');
  }

  async pedirCuenta() {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea pedir la cuenta?',
      'success'
    );
    if (respuesta !== true) {
      return;
    }

    this.mostrarSpinner = true;
    const error = await this.enviarNotificacionMozos();
    this.mostrarSpinner = false;
    if (error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.clientState.setEstado('cuenta-pedida');
    this.ui.mostrarToast('Se pidió la cuenta al mozo', 'exito');
    this.router.navigateByUrl('/');
  }

  async enviarNotificacionMozos() {
    const { data, error } = await this.db.buscarTokensMozos();
    if (!data || error) {
      return true;
    }
    for (const mozo of data) {
      if (mozo.token_push) {
        this.pushNotifications.enviarNotificacion({
          tokenDispositivo: mozo.token_push,
          titulo: 'Cuenta solicitada',
          cuerpo: `La mesa N° ${
            this.auth.userDB()?.mesa || 'desconocida'
          } solicitó la cuenta`,
          data: { tipo: TipoNotificacion.ClienteSolicitaCuenta },
        });
      }
    }
    return false;
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
