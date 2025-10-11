import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import {
  RealtimeChannel,
  RealtimePostgresInsertPayload,
  RealtimePostgresUpdatePayload,
} from '@supabase/supabase-js';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import {
  IonAccordion,
  IonButton,
  IonIcon,
  IonTextarea,
  IonLabel,
  IonItem,
  IonAccordionGroup,
  IonText,
  IonHeader,
  IonToolbar,
  IonFooter,
  IonContent,
  IonTitle,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { send } from 'ionicons/icons';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DatePipe } from '@angular/common';
import { Usuario } from 'src/app/interfaces/usuario';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    IonTitle,
    IonContent,
    IonFooter,
    IonToolbar,
    IonHeader,
    IonText,
    IonAccordionGroup,
    IonItem,
    IonLabel,
    IonAccordion,
    IonButton,
    IonIcon,
    IonTextarea,
    SpinnerComponent,
    DatePipe,
  ],
})
export class ChatMozoPage implements OnDestroy {
  dbService = inject(DbService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  mensajes = signal<MensajeChat[]>([]);
  mensajesPorCliente = computed(() => this.separarMensajesPorCliente());
  mozo = computed(() => this.authService.userDB());

  suscripcion: RealtimeChannel;

  mensajesParaEnviar: Record<string, string> = {};
  mensajeParaEnviar = '';
  mostrarSpinner = false;

  constructor() {
    addIcons({ send });

    this.dbService.leerMensajesChat().then((data) => {
      const mensajesSinResponder = data.filter((mensaje) => {
        return (
          mensaje.respondido === false && mensaje.usuario.perfil !== 'mozo'
        );
      });
      this.mensajes.set(mensajesSinResponder);
    });

    const canal = this.dbService.supabase.channel('table-db-changes');

    this.suscripcion = canal.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat',
      },
      (payload) => this.callbackInsert(payload)
    );

    this.suscripcion = canal.on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'chat',
      },
      (payload) => this.callbackUpdate(payload)
    );

    this.suscripcion.subscribe();
  }

  async callbackInsert(
    payload: RealtimePostgresInsertPayload<{ [key: string]: any }>
  ) {
    const esRespuestaDeMozo = payload.new['respuesta_id_cliente'] !== null;

    if (esRespuestaDeMozo) {
      return;
    }

    // No hace un join por defecto, así que hay que traerlo manualmente
    const { data: datosUsuario } = await this.dbService.buscarUsuario(
      payload.new['id_usuario']
    );

    const nuevoMensaje: MensajeChat = payload.new as MensajeChat;
    nuevoMensaje.usuario = datosUsuario;

    this.mensajes.update((mensajesViejos) => [...mensajesViejos, nuevoMensaje]);
    console.log('se deberia actualizar...');
  }

  async callbackUpdate(
    payload: RealtimePostgresUpdatePayload<{ [key: string]: any }>
  ) {
    const mensajeActualizado: MensajeChat = payload.new as MensajeChat;
    // wake up babe, new callback hell just dropped
    this.mensajes.update((mensajes) =>
      mensajes.map((mensaje) =>
        mensaje.id === mensajeActualizado.id ? mensajeActualizado : mensaje
      )
    );
  }

  ngOnDestroy(): void {
    this.suscripcion.unsubscribe();
  }

  separarMensajesPorCliente() {
    const mensajesPorCliente: Record<
      string,
      { mesa: number; mensajes: MensajeChat[] }
    > = {};

    for (const mensaje of this.mensajes()) {
      const idCliente = mensaje.id_usuario;
      const noFueAgregado = mensajesPorCliente[idCliente] === undefined;

      if (noFueAgregado) {
        mensajesPorCliente[idCliente] = {
          mesa: mensaje.usuario.mesa,
          mensajes: [],
        };
      }

      mensajesPorCliente[idCliente].mensajes.push(mensaje);
    }

    return Object.entries(mensajesPorCliente);
  }

  async enviarMensaje(cliente: Usuario) {
    this.mostrarSpinner = true;
    const mensaje = this.mensajeParaEnviar;
    const error = await this.dbService.enviarMensajeMozo(
      this.mozo()!.id,
      cliente.id,
      mensaje
    );

    this.mostrarSpinner = false;
    if (error) {
      this.uiService.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.dbService.actualizarConsultasRespondidas(cliente.id);
    this.enviarNotificaciones(cliente, mensaje);
    this.mensajeParaEnviar = '';
  }

  enviarNotificaciones(cliente: Usuario, mensaje: string) {
    const tokenCliente = cliente.token_push;
    this.pushNotifications.enviarNotificacion({
      titulo: `Un mozo respondió tu consulta`,
      cuerpo: mensaje,
      tokenDispositivo: tokenCliente!,
      data: { tipo: TipoNotificacion.RespuestaConsulta },
    });
  }

  eventoAccordion(event: any) {
    //
  }
}
