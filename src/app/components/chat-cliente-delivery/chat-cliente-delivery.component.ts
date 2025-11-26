import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import {
  IonTextarea,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonFooter,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { send, reload } from 'ionicons/icons';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DatePipe } from '@angular/common';
import { DeliveryService } from 'src/app/services/db/delivery';
import { ClienteStateService } from 'src/app/services/cliente-state';

@Component({
  selector: 'app-chat-cliente-delivery',
  templateUrl: './chat-cliente-delivery.component.html',
  styleUrls: ['./chat-cliente-delivery.component.scss'],
  imports: [
    IonFooter,
    IonIcon,
    IonCol,
    IonRow,
    IonGrid,
    IonButton,
    FormsModule,
    ReactiveFormsModule,
    IonTextarea,
    DatePipe,
  ],
})
export class ChatClienteDeliveryComponent implements OnDestroy {
  dbService = inject(DbService);
  deliveryService = inject(DeliveryService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);
  clientState = inject(ClienteStateService);

  mensajes = signal<MensajeChat[]>([]);
  suscripcion: RealtimeChannel;
  idUsuario: string;

  enviandoMensaje = false;
  mensajeParaEnviar = '';

  constructor() {
    this.idUsuario = this.authService.userDB()!.id;
    addIcons({ send, reload });
    this.deliveryService
      .leerMensajesChatCliente(this.idUsuario)
      .then((data) => {
        this.mensajes.set([...data]);
        this.irAbajo();
      });

    const canal = this.dbService.supabase.channel('table-db-changes');

    this.suscripcion = canal.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_delivery',
      },
      async (payload) => {
        const esConsultaDelCliente =
          payload.new['id_usuario'] === this.idUsuario;

        const esRespuestaDelRepartidor =
          payload.new['respuesta_id_cliente'] === this.idUsuario;

        if (!esConsultaDelCliente && !esRespuestaDelRepartidor) {
          return;
        }

        const { data: datosUsuario } = await this.dbService.buscarUsuario(
          payload.new['id_usuario']
        );

        const nuevoMensaje: MensajeChat = payload.new as MensajeChat;
        nuevoMensaje.usuario = datosUsuario;

        this.mensajes.update((mensajesViejos) => [
          ...mensajesViejos,
          nuevoMensaje,
        ]);
        this.irAbajo();
      }
    );

    this.suscripcion.subscribe();
  }

  ngOnDestroy(): void {
    this.suscripcion.unsubscribe();
  }

  irAbajo() {
    const contenedorMensajes = document.querySelector('.mensajes');
    setTimeout(() => {
      contenedorMensajes?.scroll({ top: 1000 });
    }, 10);
  }

  async enviarMensaje() {
    this.enviandoMensaje = true;
    const error = await this.deliveryService.enviarMensajeCliente(
      this.idUsuario,
      this.mensajeParaEnviar,
      this.clientState.getPedido()?.id
    );
    setTimeout(() => {
      this.enviandoMensaje = false;
    }, 1000);

    if (error) {
      this.uiService.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.enviarNotificaciones(this.mensajeParaEnviar);
    this.mensajeParaEnviar = '';
  }

  async enviarNotificaciones(mensaje: string) {
    const { data, error } =
      await this.deliveryService.buscarTokensRepartidores();
    if (error || !data) {
      return;
    }

    for (const repartidor of data) {
      if (repartidor.token_push) {
        const nombreCliente = `${this.authService.userDB()?.nombre} ${
          this.authService.userDB()?.apellido
        }`;
        this.pushNotifications.enviarNotificacion({
          titulo: `Nueva consulta - ${nombreCliente}`,
          cuerpo: `${nombreCliente}: ${mensaje}`,
          tokenDispositivo: repartidor.token_push,
          data: { tipo: TipoNotificacion.ConsultaCliente },
        });
      }
    }
  }
}
