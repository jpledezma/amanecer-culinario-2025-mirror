import { inject, Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { AuthService } from '../auth';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { ProductosPedido } from 'src/app/interfaces/productos-pedido';
import { PedidoDelivery } from 'src/app/interfaces/pedidoDelivery';

@Injectable({
  providedIn: 'root',
})
export class DeliveryService {
  private authService = inject(AuthService);
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = this.authService.supabase;
  }

  async traerPedidosPendientes() {
    const { data, error } = await this.supabase
      .from('delivery')
      .select('*,usuario:usuarios(*)')
      .is('aprobado_duenio', null);

    return { error, data: data as PedidoDelivery[] | null };
  }

  async rechazarPedido(idPedido: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ aprobado_duenio: false })
      .eq('id', idPedido);

    return error;
  }

  async aprobarPedido(idPedido: number, tiempo: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ aprobado_duenio: true, tiempo })
      .eq('id', idPedido);

    return error;
  }

  async crearPedido(
    idUsuario: string,
    productos: ProductosPedido,
    subtotal: number,
    direccion: { calle: string; latitud: number; longitud: number }
  ) {
    const { error } = await this.supabase.from('delivery').insert([
      {
        id_usuario: idUsuario,
        productos,
        subtotal,
        direccion,
      },
    ]);

    return error;
  }
}
