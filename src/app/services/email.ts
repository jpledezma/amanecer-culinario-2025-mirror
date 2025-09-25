import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  http = inject(HttpClient);

  url = 'https://amanecer-culinario-backend.vercel.app/enviar-email';

  mensajeAceptado =
    'Su petición para crear una cuenta fue aceptada. Ya puede iniciar sesión';

  mensajeRechazado = 'Su petición para crear una cuenta fue rechazada';

  async enviarEmailRechazado(destino: string): Promise<{ error: boolean }> {
    const peticion = this.http.post(this.url, {
      sujeto: 'Cliente Amanecer Culinario',
      cuerpo: this.mensajeRechazado,
      destino: destino,
    });

    try {
      const respuesta: any = await firstValueFrom(peticion);
      if (respuesta.status === 'OK') {
        return { error: false };
      }

      return { error: true };
    } catch (err) {
      return { error: true };
    }
  }

  async enviarEmailAceptado(destino: string): Promise<{ error: boolean }> {
    const peticion = this.http.post(this.url, {
      sujeto: 'Cliente Amanecer Culinario',
      cuerpo: this.mensajeAceptado,
      destino: destino,
    });

    try {
      const respuesta: any = await firstValueFrom(peticion);
      if (respuesta.status === 'OK') {
        return { error: false };
      }

      return { error: true };
    } catch (err) {
      return { error: true };
    }
  }
}
