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
import { UiService } from 'src/app/services/ui';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { Usuario } from 'src/app/interfaces/usuario';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DeliveryService } from 'src/app/services/db/delivery';
import { DbService } from 'src/app/services/db';
import { PedidoDelivery } from 'src/app/interfaces/pedido-delivery';

@Component({
  selector: 'app-chat-individual-delivery',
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
export class ChatDeliveryPage implements OnInit, OnDestroy {
  route = inject(ActivatedRoute);
  router = inject(Router);
  db = inject(DbService);
  delivery = inject(DeliveryService);
  ui = inject(UiService);
  auth = inject(AuthService);
  pushNotifications = inject(PushNotificationsService);

  mensajes = signal<MensajeChat[]>([]);
  suscripcionRealTime?: RealtimeChannel;
  mostrarSpinner = false;
  mensajeParaEnviar = '';
  cliente: Usuario | null = null;
  pedido: PedidoDelivery | null = null;

  constructor() {
    addIcons({ send });
  }

  ngOnDestroy() {
    if (this.suscripcionRealTime) {
      this.suscripcionRealTime.unsubscribe();
    }
  }

  async ngOnInit() {
    const idCliente = this.route.snapshot.params['id'];
    const idPedido = this.route.snapshot.queryParams['id-pedido'];
    if (!idCliente) {
      this.ui.mostrarToast('El cliente no existe', 'error');
      this.router.navigateByUrl('/delivery/chats');
      return;
    }

    this.mostrarSpinner = true;
    const [mensajes, cliente, pedido] = await Promise.all([
      this.delivery.leerMensajesChatCliente(idCliente),
      this.db.buscarUsuario(idCliente),
      this.delivery.buscarPedidoPorId(+idPedido),
    ]);

    this.cliente = cliente.data;
    this.pedido = pedido;
    this.mostrarSpinner = false;

    if (mensajes.length == 0) {
      this.ui.mostrarToast('No hay mensajes del cliente');
      this.router.navigateByUrl('/delivery/chats');
      return;
    }

    this.mensajes.set([...mensajes]);
    this.irAbajo();

    // RealTime
    const canal = this.db.supabase.channel('table-db-changes');
    this.suscripcionRealTime = canal.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_delivery',
      },
      async (payload) => {
        const esConsultaDelCliente = payload.new['id_usuario'] === idCliente;

        const esRespuestaDelRepartidor =
          payload.new['respuesta_id_cliente'] === idCliente;

        if (!esConsultaDelCliente && !esRespuestaDelRepartidor) {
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
  }

  irAbajo() {
    const contenedorMensajes = document.querySelector('.mensajes');
    setTimeout(() => {
      contenedorMensajes?.scroll({ top: 1000 });
    }, 25);
  }

  async enviarMensaje() {
    this.mostrarSpinner = true;
    const error = await this.delivery.enviarMensajeDelivery(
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
    this.delivery.actualizarConsultasRespondidas(this.cliente!.id);
  }

  enviarNotificaciones(mensaje: string) {
    const tokenCliente = this.cliente!.token_push;
    if (!tokenCliente) {
      return;
    }

    this.pushNotifications.enviarNotificacion({
      titulo: 'El repartidor respondió tu consulta',
      cuerpo: mensaje,
      tokenDispositivo: tokenCliente!,
      data: { tipo: TipoNotificacion.RespuestaConsulta },
    });
  }
}
