import { Component, inject, OnDestroy, signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { IonTextarea, IonButton } from '@ionic/angular/standalone';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-cliente',
  templateUrl: './chat-cliente.component.html',
  styleUrls: ['./chat-cliente.component.scss'],
  imports: [IonButton, FormsModule, ReactiveFormsModule, IonTextarea],
})
export class ChatClienteComponent implements OnDestroy {
  dbService = inject(DbService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  mensajes = signal<MensajeChat[]>([]);
  suscripcion: RealtimeChannel;

  mensajeParaEnviar = '';

  constructor() {
    this.dbService.leerMensajesChat().then((data) => {
      this.mensajes.set([...data]);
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
      }
    );

    this.suscripcion.subscribe();
  }

  ngOnDestroy(): void {
    this.suscripcion.unsubscribe();
  }

  async enviarMensaje() {
    const error = await this.dbService.enviarMensajeCliente(
      this.authService.userDB()?.id || '',
      this.mensajeParaEnviar
    );

    if (error) {
      this.uiService.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.mensajeParaEnviar = '';
  }
}
