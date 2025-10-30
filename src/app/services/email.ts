import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  crearPlantillaAprobado,
  crearPlantillaFactura,
  crearPlantillaRechazado,
} from './email.plantillas';
import { Cliente } from '../interfaces/cliente';
import { Usuario } from '../interfaces/usuario';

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

  async enviarEmailFactura(
    cliente: Usuario,
    urlFactura: string,
    total: number
  ) {
    const mensaje = crearPlantillaFactura(
      `${cliente.nombre} ${cliente.apellido}`,
      urlFactura,
      total
    );
    const peticion = this.http.post(this.url, {
      sujeto: 'Factura del pedido',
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
