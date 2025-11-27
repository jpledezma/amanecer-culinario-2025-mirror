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

@Component({
  selector: 'app-chat-cliente',
  templateUrl: './chat-cliente.component.html',
  styleUrls: ['./chat-cliente.component.scss'],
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
export class ChatClienteComponent implements OnDestroy {
  dbService = inject(DbService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  mensajes = signal<MensajeChat[]>([]);
  suscripcion: RealtimeChannel;

  enviandoMensaje = false;
  mensajeParaEnviar = '';
  cliente = computed(() => this.authService.userDB());

  constructor() {
    addIcons({ send, reload });
    this.dbService.leerMensajesChatCliente(this.cliente()!.id).then((data) => {
      this.mensajes.set([...data]);
      this.irAbajo();
    });

    const canal = this.dbService.supabase.channel('table-db-changes');

    this.suscripcion = canal.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat',
      },
      async (payload) => {
        const esConsultaDelCliente =
          payload.new['id_usuario'] === this.cliente()?.id;

        const esRespuestaDelMozo =
          payload.new['respuesta_id_cliente'] === this.cliente()?.id;

        if (!esConsultaDelCliente && !esRespuestaDelMozo) {
          return;
        }

        // No hace un join por defecto, así que hay que traerlo manualmente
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
    const error = await this.dbService.enviarMensajeCliente(
      this.cliente()!.id,
      this.mensajeParaEnviar
    );
    this.enviandoMensaje = false;

    if (error) {
      this.uiService.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.enviarNotificaciones(this.mensajeParaEnviar);
    this.mensajeParaEnviar = '';
  }

  async enviarNotificaciones(mensaje: string) {
    const { data, error } = await this.dbService.buscarTokensMozos();
    if (error || !data) {
      return;
    }

    for (const mozo of data) {
      if (mozo.token_push) {
        const mesaCliente = this.cliente()?.mesa || 'desconocida';
        this.pushNotifications.enviarNotificacion({
          titulo: `Nueva consulta - Mesa ${mesaCliente}`,
          cuerpo: `Mesa ${mesaCliente}: ${mensaje}`,
          tokenDispositivo: mozo.token_push,
          data: { tipo: TipoNotificacion.ConsultaCliente },
        });
      }
    }
  }
}
