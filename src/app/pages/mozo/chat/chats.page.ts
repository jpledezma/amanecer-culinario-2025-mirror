import { Component, computed, inject, signal } from '@angular/core';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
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
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { DatePipe } from '@angular/common';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-chat',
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
    DatePipe,
  ],
})
export class ChatsMozoPage {
  dbService = inject(DbService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);
  router = inject(Router);

  mensajes = signal<MensajeChat[]>([]);
  mensajesPorMesa = computed(() => this.separarMensajesPorMesa());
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
    const mensajes = await this.dbService.leerMensajesChat();
    const mensajesSinResponder = mensajes.filter((mensaje) => {
      return mensaje.respondido === false && mensaje.usuario.perfil !== 'mozo';
    });

    this.mensajes.set(mensajesSinResponder);
  }

  separarMensajesPorMesa() {
    const mensajesPorMesa: {
      mesa: number;
      fecha: string;
      cantidadMsj: number;
      idCliente: string;
    }[] = [];

    for (const mensaje of this.mensajes()) {
      const indexCliente = mensajesPorMesa.findIndex(
        (cliente) => cliente.mesa === mensaje.usuario.mesa
      );
      const noFueAgregado = indexCliente === -1;

      if (noFueAgregado) {
        mensajesPorMesa.push({
          mesa: mensaje.usuario.mesa,
          fecha: mensaje.created_at,
          cantidadMsj: 1,
          idCliente: mensaje.id_usuario,
        });
      } else {
        mensajesPorMesa[indexCliente].cantidadMsj += 1;
        mensajesPorMesa[indexCliente].fecha = mensaje.created_at;
      }
    }

    return mensajesPorMesa;
  }

  verChat(idCliente: string) {
    this.router.navigateByUrl('mozo/chat/' + idCliente);
  }
}
