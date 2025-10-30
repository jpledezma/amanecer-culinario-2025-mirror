import { inject, Injectable, computed } from '@angular/core';
import {
  ActionPerformed as ActionPerformedPush,
  PushNotifications,
  PushNotificationSchema,
  Token,
} from '@capacitor/push-notifications';
import {
  LocalNotifications,
  ActionPerformed as ActionPerformedLocal,
} from '@capacitor/local-notifications';
import { AuthService } from './auth';
import { UiService } from './ui';
import { Notificacion } from '../interfaces/notificacion';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { TipoNotificacion } from '../enums/tipo-notificacion';
import { Browser } from '@capacitor/browser';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
  authService = inject(AuthService);
  uiService = inject(UiService);
  http = inject(HttpClient);
  router = inject(Router);

  token: string | null = null;
  url = 'https://amanecer-culinario-backend.vercel.app/enviar-notificacion';

  async registrarNotificaciones() {
    const estadoActual = await PushNotifications.checkPermissions();

    // Pedir que se active el permiso de notificaciones
    const resultadoPrompt = await PushNotifications.requestPermissions();
    if (resultadoPrompt.receive === 'granted') {
      PushNotifications.register();
    } else {
      this.uiService.mostrarToast(
        'No se permitieron recibir notificaciones',
        'error'
      );
      return;
    }

    // Las notificaciones se activan correctamente
    PushNotifications.addListener('registration', (token: Token) => {
      this.token = token.value;
      // Mostrar mensaje si es la primera vez que se activan las notificaciones
      if (estadoActual.receive !== 'granted') {
        this.uiService.mostrarToast('Se activaron las notificaciones', 'exito');
      }
    });

    // Cuando falla al registrarse por primera vez
    // ej. No hay wifi
    PushNotifications.addListener('registrationError', (error: any) => {
      this.uiService.mostrarToast(
        'Ocurrió un error inesperado. No se pudieron activar las notificaciones',
        'error'
      );
    });

    this.registrarEventosNotificaciones();
  }

  async registrarEventosNotificaciones(reiniciarListeners: boolean = false) {
    if (reiniciarListeners) {
      await PushNotifications.removeAllListeners();
      await LocalNotifications.removeAllListeners();
    }

    // Evento al recibir una notificacion push con la app abierta
    PushNotifications.addListener(
      'pushNotificationReceived',
      (notificacion: PushNotificationSchema) => {
        // crear una copia como notificacion local
        LocalNotifications.schedule({
          notifications: [
            {
              id: 0,
              title: notificacion.title || 'Amanecer culinario',
              body: notificacion.body || 'Notificacion recibida',
              extra: { data: notificacion.data },
            },
          ],
        });
      }
    );

    // Evento al tocar una notificacion push
    PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (accion: ActionPerformedPush) => {
        this.manejarToqueNotificaciones(
          accion.notification.data.tipo,
          accion.notification.data.url
        );
      }
    );

    // Evento al tocar una notificacion local
    LocalNotifications.addListener(
      'localNotificationActionPerformed',
      (accion: ActionPerformedLocal) => {
        this.manejarToqueNotificaciones(
          accion.notification.extra.data.tipo,
          accion.notification.extra.data.url
        );
      }
    );
  }

  manejarToqueNotificaciones(tipo: TipoNotificacion, url?: string) {
    const perfil = computed(() => this.authService.userDB()?.perfil);

    switch (tipo) {
      case TipoNotificacion.NuevoClienteRegistrado:
        this.router.navigateByUrl('/admin/clientes');
        break;
      case TipoNotificacion.ClienteEnListaEspera:
        this.router.navigateByUrl('/maitre/lista-espera');
        break;
      case TipoNotificacion.ClienteAsignadoAMesa:
        // esto recarga la página?
        this.router.navigateByUrl('/');
        break;
      case TipoNotificacion.ConsultaCliente:
        this.router.navigateByUrl('/mozo/chat');
        break;
      case TipoNotificacion.RespuestaConsulta:
        // se podrá abrir el modal del chat?
        break;
      case TipoNotificacion.ClienteHacePedido:
        this.router.navigateByUrl('/mozo/pedidos');
        break;
      case TipoNotificacion.MozoRechazaPedido:
        // Nada que hacer
        break;
      case TipoNotificacion.MozoConfirmaPedido:
        if (perfil() === 'cocinero') {
          this.router.navigateByUrl('/cocinero/pedidos');
        } else if (perfil() === 'bartender') {
          this.router.navigateByUrl('/bartender/pedidos');
        }
        // recargar cliente
        break;
      case TipoNotificacion.PedidoCompleto:
        if (perfil() === 'mozo') {
          this.router.navigateByUrl('/mozo/pedidos');
        }
        break;
      case TipoNotificacion.ClienteSolicitaCuenta:
        //
        break;
      case TipoNotificacion.MozoConfirmaPago:
        if (perfil() === 'cliente_anonimo' && url) {
          Browser.open({ url: url });
        }
        break;
    }
  }

  async enviarNotificacion(
    notificacion: Notificacion
  ): Promise<{ error: string | null }> {
    const peticion = this.http.post(this.url, notificacion);
    const respuesta: any = await firstValueFrom(peticion);

    if (respuesta.status === 'OK') {
      return { error: null };
    }

    return { error: respuesta.error };
  }
}
