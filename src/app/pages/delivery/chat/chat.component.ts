import {
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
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
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonAvatar,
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
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
  imports: [
    IonRefresherContent,
    CommonModule,
    IonRefresher,
    FormsModule,
    ReactiveFormsModule,
    IonTitle,
    IonContent,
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
    DatePipe,
    IonAvatar,
  ],
})
export class ChatComponent implements OnDestroy {
  readonly ID_USUARIO_FIJO = 'b0861d64-f77f-49ab-bf20-1c982fc353cb';

  dbService = inject(DbService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  mensajes = signal<MensajeChat[]>([]);
  mensajesPorCliente = computed(() => this.separarMensajesPorCliente());
  delivery = computed(() => this.authService.userDB());

  suscripcion!: RealtimeChannel;
  clienteActivo = signal<string | null>(null);
  mensajesParaEnviar: Record<string, string> = {};
  mostrarSpinner = false;

  constructor() {
    addIcons({ send });
    this.mostrarSpinner = true;
    this.inicializar();
  }

  async inicializar() {
    await this.cargarMensajes();
    this.mostrarSpinner = false;
    this.iniciarSuscripcionRealtime();
  }

  // ===============================
  // 🔁 SUSCRIPCIÓN REALTIME
  // ===============================

  iniciarSuscripcionRealtime() {
    this.suscripcion = this.dbService.supabase
      .channel('chat-delivery-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_delivery' },
        (payload) => this.callbackInsert(payload)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'chat_delivery' },
        (payload) => this.callbackUpdate(payload)
      )
      .subscribe((status) => {
        console.log('✅ Suscripción realtime activa:', status);
      });
  }

  ngOnDestroy(): void {
    if (this.suscripcion) {
      this.dbService.supabase.removeChannel(this.suscripcion);
    }
  }

  // ===============================
  // 📩 CARGAR Y AGRUPAR MENSAJES
  // ===============================

  async cargarMensajes() {
    const mensajes = await this.dbService.leerMensajesChatDelivery();
    console.log('📥 Mensajes cargados:', mensajes);

    this.mensajes.set(mensajes);
    this.mensajesParaEnviar = {};

    for (const mensaje of mensajes) {
      const idUsuario =
        typeof mensaje.id_usuario === 'string'
          ? mensaje.id_usuario
          : (mensaje as any).id_usuario?.id || null;
      if (idUsuario) this.mensajesParaEnviar[idUsuario] = '';
    }
  }

  separarMensajesPorCliente() {
    const mensajesPorCliente: Record<string, MensajeChat[]> = {};

    for (const mensaje of this.mensajes()) {
      const idUsuario =
        typeof mensaje.id_usuario === 'string'
          ? mensaje.id_usuario
          : (mensaje as any).id_usuario?.id || null;

      let idCliente: string | null = null;

      if (idUsuario && idUsuario !== this.ID_USUARIO_FIJO) {
        idCliente = idUsuario;
      } else if (mensaje.respuesta_id_cliente) {
        idCliente =
          typeof mensaje.respuesta_id_cliente === 'string'
            ? mensaje.respuesta_id_cliente
            : (mensaje.respuesta_id_cliente as any)?.id || null;
      }

      if (!idCliente) continue;

      if (!mensajesPorCliente[idCliente]) mensajesPorCliente[idCliente] = [];
      mensajesPorCliente[idCliente].push(mensaje);
    }

    // Ordenar por fecha
    for (const id in mensajesPorCliente) {
      mensajesPorCliente[id].sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }

    return Object.entries(mensajesPorCliente);
  }

  // ===============================
  // 🔁 CALLBACKS REALTIME
  // ===============================

  async callbackInsert(
    payload: RealtimePostgresInsertPayload<{ [key: string]: any }>
  ) {
    console.log('🆕 Nuevo mensaje:', payload.new);

    const nuevoMensaje = payload.new as MensajeChat;

    // Cargar info del usuario si no viene
    if (!nuevoMensaje.usuario) {
      const { data: datosUsuario } = await this.dbService.buscarUsuario(
        nuevoMensaje.id_usuario
      );
      nuevoMensaje.usuario = datosUsuario;
    }

    // Agregarlo al signal local si pertenece al grupo activo
    this.mensajes.update((viejos) => {
      const existe = viejos.some((m) => m.id === nuevoMensaje.id);
      return existe ? viejos : [...viejos, nuevoMensaje];
    });
  }

  async callbackUpdate(
    payload: RealtimePostgresUpdatePayload<{ [key: string]: any }>
  ) {
    const mensajeActualizado = payload.new as MensajeChat;

    this.mensajes.update((mensajes) =>
      mensajes.map((m) =>
        m.id === mensajeActualizado.id ? { ...m, ...mensajeActualizado } : m
      )
    );
  }

  // ===============================
  // 🧠 CAMBIAR CLIENTE (accordion)
  // ===============================

  cambiarCliente(event: CustomEvent) {
    const idSeleccionado = event.detail.value;
    this.clienteActivo.set(idSeleccionado);
    console.log('👤 Cliente activo:', idSeleccionado);
  }

  obtenerCliente(mensajes: MensajeChat[]) {
    return mensajes.find((m) => m.id_usuario !== this.ID_USUARIO_FIJO)?.usuario;
  }

  // ===============================
  // ✉️ ENVIAR MENSAJE
  // ===============================

  async enviarMensaje(cliente: Usuario) {
    const mensaje = this.mensajesParaEnviar[cliente.id];
    if (!mensaje?.trim()) return;

    this.mostrarSpinner = true;

    const error = await this.dbService.enviarMensajeDelivery(
      this.ID_USUARIO_FIJO,
      cliente.id,
      mensaje
    );

    this.mostrarSpinner = false;
    if (error) {
      this.uiService.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.uiService.mostrarToast('Se envió la respuesta', 'exito');
    this.dbService.actualizarConsultasRespondidas(cliente.id);
    this.enviarNotificaciones(cliente, mensaje);
    this.mensajesParaEnviar[cliente.id] = '';
  }

  enviarNotificaciones(cliente: Usuario, mensaje: string) {
    if (!cliente.token_push) return;
    this.pushNotifications.enviarNotificacion({
      titulo: `Un delivery respondió tu consulta`,
      cuerpo: mensaje,
      tokenDispositivo: cliente.token_push,
      data: { tipo: TipoNotificacion.RespuestaConsulta },
    });
  }

  // ===============================
  // 🔁 REFRESCAR
  // ===============================

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarMensajes();
    event.target.complete();
  }
}
