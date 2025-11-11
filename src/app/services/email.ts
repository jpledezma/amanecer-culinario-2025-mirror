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
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  crearPlantillaCorreoRechazoReserva,
  crearPlantillaCorreoConfirmacionReserva,
} from './email.plantillas';

@Injectable({
  providedIn: 'root',
})
export class EmailService {
  http = inject(HttpClient);
  supabase: SupabaseClient;
  url = 'https://amanecer-culinario-backend.vercel.app/enviar-email';

  constructor() {
    this.supabase = createClient(
      'https://bbpsclylfbwqvyigcpja.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJicHNjbHlsZmJ3cXZ5aWdjcGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1MDM0OTUsImV4cCI6MjA3MjA3OTQ5NX0.4DQOalKHU6vyuK43pZUPDbfUHAqZxl2jAs5uwEJpZms'
    );
  }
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

  async enviarCorreoConfirmacionReserva(
    reserva: any,
    mesa: any,
    cliente: Cliente
  ) {
    const html = crearPlantillaCorreoConfirmacionReserva(reserva, mesa);

    const peticion = this.http.post(this.url, {
      sujeto: 'Reserva confirmada - Amanecer Culinario',
      cuerpo: html,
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

  async enviarCorreoRechazoReserva(
    reserva: any,
    motivo: string,
    cliente: Cliente
  ) {
    const mensaje = crearPlantillaCorreoRechazoReserva(reserva, motivo);

    const peticion = this.http.post(this.url, {
      sujeto: 'Reserva rechazada - Amanecer Culinario',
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
