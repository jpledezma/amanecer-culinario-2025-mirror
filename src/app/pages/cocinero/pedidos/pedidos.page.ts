import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonText,
  IonAccordion,
  IonItem,
  IonLabel,
  IonAccordionGroup,
  IonFooter,
  IonCheckbox,
  IonButton,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';

@Component({
  selector: 'app-pedidos-cocina',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonButton,
    IonCheckbox,
    IonFooter,
    IonAccordionGroup,
    IonLabel,
    IonItem,
    IonAccordion,
    IonText,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonRefresher,
    CommonModule,
    DatePipe,
    SpinnerComponent,
  ],
})
export class PedidosCocinaPage implements OnInit {
  dbService = inject(DbService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  mostrarSpinner = false;
  pedidos: any[] = [];

  constructor() {}

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarPedidos();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarPedidos();
    event.target.complete();
  }

  async cargarPedidos() {
    const { data, error } = await this.dbService.traerProductosPedido('cocina');
    if (error) {
      this.pedidos = [];
      this.uiService.mostrarToast(
        'Ocurrió un error inesperado. No se pudieron traer los pedidos',
        'error'
      );
      return;
    }
    this.pedidos = data ?? [];
    this.pedidos = this.pedidos.filter(
      (producto) => producto.cocina_listo !== true
    );
  }

  async completarPedido(pedido: any) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro que desea completar el pedido?',
      'success'
    );

    if (respuesta !== true) return;

    this.mostrarSpinner = true;
    const error = await this.dbService.completarPedido('cocina', pedido.id);
    this.mostrarSpinner = false;
    if (error) {
      this.uiService.mostrarToast(
        'Ocurrió un error inesperado. No se pudo completar el pedido',
        'error'
      );
      return;
    }
    this.cargarPedidos();
    this.uiService.mostrarToast('Se completó el pedido', 'exito');
    this.enviarNotificacion(pedido);
  }

  async enviarNotificacion(pedido: any) {
    const { data, error } = await this.dbService.verEstadoPedido(pedido.id);

    if (data && data.cocina_listo && data.bar_listo) {
      this.pushNotifications.enviarNotificacion({
        tokenDispositivo: pedido.usuario.token_push,
        titulo: '¡Tu pedido está listo!',
        cuerpo: 'En breve el mozo entregará tu pedido',
        data: { tipo: TipoNotificacion.PedidoCompleto },
      });
    }
  }
}
