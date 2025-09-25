import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  crearPlantillaAprobado,
  crearPlantillaRechazado,
} from './email.plantillas';
import { Cliente } from '../interfaces/cliente';

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  http = inject(HttpClient);

  url = 'https://amanecer-culinario-backend.vercel.app/enviar-email';

  async enviarEmailRechazado(cliente: Cliente): Promise<{ error: boolean }> {
    const mensaje = crearPlantillaRechazado(
      `${cliente.nombre} ${cliente.apellido}`
    );
    const peticion = this.http.post(this.url, {
      sujeto: 'Cliente Amanecer Culinario',
      cuerpo: mensaje,
      destino: cliente.email,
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

  async enviarEmailAprobado(cliente: Cliente): Promise<{ error: boolean }> {
    const mensaje = crearPlantillaAprobado(
      `${cliente.nombre} ${cliente.apellido}`
    );
    const peticion = this.http.post(this.url, {
      sujeto: 'Cliente Amanecer Culinario',
      cuerpo: mensaje,
      destino: cliente.email,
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
