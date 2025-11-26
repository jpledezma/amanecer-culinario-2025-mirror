import { Component, computed, inject, signal } from '@angular/core';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import {
  IonText,
  IonHeader,
  IonToolbar,
  IonFooter,
  IonContent,
  IonTitle,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonIcon,
  IonButton,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowRedo } from 'ionicons/icons';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { Router } from '@angular/router';
import { DeliveryService } from 'src/app/services/db/delivery';
import { Usuario } from 'src/app/interfaces/usuario';

@Component({
  selector: 'app-chats-delivery',
  templateUrl: './chats.page.html',
  styleUrls: ['./chats.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonIcon,
    IonRefresherContent,
    IonRefresher,
    FormsModule,
    ReactiveFormsModule,
    IonTitle,
    IonContent,
    IonFooter,
    IonToolbar,
    IonHeader,
    IonText,
    SpinnerComponent,
  ],
})
export class ChatsDeliveryPage {
  delivery = inject(DeliveryService);
  router = inject(Router);

  mensajes = signal<MensajeChat[]>([]);
  mensajesPorPedido = computed(() => this.separarMensajesPorPedido());
  mostrarSpinner = false;

  constructor() {
    addIcons({ arrowRedo });

    this.mostrarSpinner = true;
    this.cargarMensajes().then(() => {
      this.mostrarSpinner = false;
    });
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarMensajes();
    event.target.complete();
  }

  async cargarMensajes() {
    const mensajes = await this.delivery.leerMensajesChat();
    const mensajesSinResponder = mensajes.filter((mensaje) => {
      return (
        mensaje.respondido !== true && mensaje.usuario.perfil !== 'delivery'
      );
    });

    this.mensajes.set(mensajesSinResponder);
  }

  separarMensajesPorPedido() {
    const mensajesPorPedido: {
      pedido: any;
      fecha: string;
      cantidadMsj: number;
      cliente: Usuario;
    }[] = [];

    for (const mensaje of this.mensajes()) {
      const indexCliente = mensajesPorPedido.findIndex(
        (msj) => msj.pedido.id === mensaje.id_pedido
      );

      const noFueAgregado = indexCliente === -1;

      if (noFueAgregado) {
        mensajesPorPedido.push({
          pedido: mensaje.pedido,
          fecha: mensaje.created_at,
          cantidadMsj: 1,
          cliente: mensaje.usuario,
        });
      } else {
        mensajesPorPedido[indexCliente].cantidadMsj += 1;
        mensajesPorPedido[indexCliente].fecha = mensaje.created_at;
      }
    }

    return mensajesPorPedido;
  }

  verChat(idCliente: string, idPedido: number) {
    this.router.navigateByUrl(
      `delivery/chat/${idCliente}?id-pedido=${idPedido}`
    );
  }
}
