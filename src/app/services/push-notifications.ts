import { inject, Injectable } from '@angular/core';
import { PushNotifications, Token } from '@capacitor/push-notifications';
import { AuthService } from './auth';
import { UiService } from './ui';
import { Notificacion } from '../interfaces/notificacion';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
  authService = inject(AuthService);
  uiService = inject(UiService);
  http = inject(HttpClient);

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
      console.log('Error on registration: ' + JSON.stringify(error));
    });

    // Esto para despues

    /*
    // Show us the notification payload if the app is open on our device
    PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema) => {
        console.log('Push received: ' + JSON.stringify(notification));
        alert('Push received: ' + JSON.stringify(notification));
      }
    );

    // Method called when tapping on a notification
    PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (notification: ActionPerformed) => {
        console.log('Push action performed: ' + JSON.stringify(notification));
        alert('Push action performed: ' + JSON.stringify(notification));
      }
    );

    */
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
