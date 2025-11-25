import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { AuthService } from 'src/app/services/auth';
import { DeliveryService } from 'src/app/services/db/delivery';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import {
  ClienteStateService,
  EstadoCliente,
} from 'src/app/services/cliente-state';
import { PedidoDelivery } from 'src/app/interfaces/pedido-delivery';

@Component({
  selector: 'app-pedido-delivery',
  templateUrl: './pedido-delivery.page.html',
  styleUrls: ['./pedido-delivery.page.scss'],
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
export class PedidoDeliveryPage implements OnInit {
  private ui = inject(UiService);
  private delivery = inject(DeliveryService);
  private auth = inject(AuthService);
  private clientState = inject(ClienteStateService);
  private router = inject(Router);

  pedidoActual?: PedidoDelivery;
  estadoCliente: EstadoCliente;
  mostrarDetallePedido = true;
  mostrarSpinner = false;

  constructor() {
    addIcons({ checkmark, close });
    this.estadoCliente = this.clientState.leerEstado();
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

    const { data, error } = await this.delivery.traerPedidosUsuario(idUsuario);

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
    const error = await this.delivery.confirmarEntregaPedido(
      this.pedidoActual!.id
    );
    this.mostrarSpinner = false;

    if (error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.clientState.setEstado('pedido-delivery-entregado');
    this.ui.mostrarToast('Se confirmo la recepción del pedido', 'exito');
    this.router.navigateByUrl('/');
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
