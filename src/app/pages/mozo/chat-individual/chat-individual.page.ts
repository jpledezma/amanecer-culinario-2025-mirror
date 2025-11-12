import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonFooter,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButton,
  IonTextarea,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { send } from 'ionicons/icons';
import { RealtimeChannel } from '@supabase/supabase-js';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { Usuario } from 'src/app/interfaces/usuario';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';

@Component({
  selector: 'app-chat-individual',
  templateUrl: './chat-individual.page.html',
  styleUrls: ['./chat-individual.page.scss'],
  standalone: true,
  imports: [
    IonTextarea,
    IonButton,
    IonIcon,
    IonCol,
    IonRow,
    IonGrid,
    IonFooter,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    SpinnerComponent,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class ChatMozoPage implements OnInit, OnDestroy {
  route = inject(ActivatedRoute);
  router = inject(Router);
  db = inject(DbService);
  ui = inject(UiService);
  auth = inject(AuthService);
  pushNotifications = inject(PushNotificationsService);

  mensajes = signal<MensajeChat[]>([]);
  suscripcionRealTime?: RealtimeChannel;
  mostrarSpinner = false;
  mensajeParaEnviar = '';
  cliente: Usuario | null = null;

  constructor() {
    addIcons({ send });
  }

  async ngOnInit() {
    const idCliente = this.route.snapshot.params['id'];
    if (!idCliente) {
      this.ui.mostrarToast('El cliente no existe', 'error');
      this.router.navigateByUrl('/mozo/chats');
      return;
    }

    this.mostrarSpinner = true;
    const mensajes = await this.db.leerMensajesChatCliente(idCliente);
    this.cliente = (await this.db.buscarUsuario(idCliente)).data;
    this.mostrarSpinner = false;

    if (mensajes.length == 0) {
      this.ui.mostrarToast('No hay mensajes del cliente', 'error');
      this.router.navigateByUrl('/mozo/chats');
      return;
    }

    this.mensajes.set([...mensajes]);

    // RealTime
    const canal = this.db.supabase.channel('table-db-changes');
    this.suscripcionRealTime = canal.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat',
      },
      async (payload) => {
        const esConsultaDelCliente = payload.new['id_usuario'] === idCliente;

        const esRespuestaDelMozo =
          payload.new['respuesta_id_cliente'] === idCliente;

        if (!esConsultaDelCliente && !esRespuestaDelMozo) {
          return;
        }

        const { data: datosUsuario } = await this.db.buscarUsuario(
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
    this.suscripcionRealTime.subscribe();
    console.log(this.mensajes());
  }

  ngOnDestroy() {
    if (this.suscripcionRealTime) {
      this.suscripcionRealTime.unsubscribe();
    }
  }

  irAbajo() {
    const contenedorMensajes = document.querySelector('.mensajes');
    setTimeout(() => {
      contenedorMensajes?.scroll({ top: 1000 });
    }, 10);
  }

  async enviarMensaje() {
    this.mostrarSpinner = true;
    const error = await this.db.enviarMensajeMozo(
      this.auth.userDB()!.id,
      this.cliente!.id,
      this.mensajeParaEnviar
    );

    this.mostrarSpinner = false;
    if (error) {
      this.ui.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.enviarNotificaciones(this.mensajeParaEnviar);
    this.mensajeParaEnviar = '';
    this.db.actualizarConsultasRespondidas(this.cliente!.id);
  }

  enviarNotificaciones(mensaje: string) {
    const tokenCliente = this.cliente!.token_push;
    if (!tokenCliente) {
      return;
    }

    this.pushNotifications.enviarNotificacion({
      titulo: `Un mozo respondió tu consulta`,
      cuerpo: mensaje,
      tokenDispositivo: tokenCliente!,
      data: { tipo: TipoNotificacion.RespuestaConsulta },
    });
  }
}
