import { inject, Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { AuthService } from '../auth';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { ProductosPedido } from 'src/app/interfaces/productos-pedido';
import { PedidoDelivery } from 'src/app/interfaces/pedido-delivery';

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
      .is('aprobado', null);

    return { error, data: data as PedidoDelivery[] | null };
  }

  async traerProductosPedido(sector: 'bar' | 'cocina') {
    const { data, error } = await this.supabase.from('delivery').select(
      `
      id,
      created_at,
      direccion,
      ${sector}_listo,
      productos->${sector}, 
      usuario:usuarios(token_push)
      `
    );

    return { data, error };
  }

  async verEstadoPedido(id: number) {
    const { data, error } = await this.supabase
      .from('delivery')
      .select('cocina_listo, bar_listo, entregado, pago')
      .eq('id', id)
      .single();
    return { data, error };
  }

  async completarPedido(sector: 'bar' | 'cocina', idPedido: number) {
    const key = `${sector}_listo`;
    const sector_listo: any = {};
    sector_listo[key] = true;

    const { error } = await this.supabase
      .from('delivery')
      .update(sector_listo)
      .eq('id', idPedido);

    return error;
  }

  async traerPedidosParaEntregar() {
    const { data, error } = await this.supabase
      .from('delivery')
      .select('*,usuario:usuarios(*)')
      .eq('cocina_listo', true)
      .eq('bar_listo', true);

    return { error, data: data as PedidoDelivery[] | null };
  }

  async traerPedidosUsuario(idUsuario: string) {
    const { data, error } = await this.supabase
      .from('delivery')
      .select('*')
      .eq('id_usuario', idUsuario);

    return { error, data: data as PedidoDelivery[] | null };
  }

  async rechazarPedido(idPedido: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ aprobado: false })
      .eq('id', idPedido);

    return error;
  }

  async aprobarPedido(idPedido: number, tiempo: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ aprobado: true, tiempo })
      .eq('id', idPedido);

    return error;
  }

  async crearPedido(
    idUsuario: string,
    productos: ProductosPedido,
    subtotal: number,
    direccion: {
      calle: string;
      numero: number;
      latitud: number;
      longitud: number;
    },
    distanciaKm?: number,
    tiempoMin?: number
  ) {
    const { error } = await this.supabase.from('delivery').insert([
      {
        id_usuario: idUsuario,
        productos,
        subtotal,
        direccion,
        distancia: distanciaKm || 0,
        tiempo: tiempoMin || 0,
      },
    ]);

    return error;
  }

  async actualizarDescuento(pedidoId: number, descuento: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ descuento })
      .eq('id', pedidoId);

    return error;
  }

  async pagarCuenta(pedidoId: number, propina: number = 0) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ pago: true, propina })
      .eq('id', pedidoId);

    return error;
  }

  async confirmarEntregaPedido(idPedido: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ entregado: true })
      .eq('id', idPedido);

    return error;
  }

  async retirarPedido(idPedido: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ delivery_listo: true })
      .eq('id', idPedido);

    return error;
  }

  async confirmarPago(idPedido: number) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ pago_confirmacion: true })
      .eq('id', idPedido);

    return error;
  }

  async buscarTokensRepartidores() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .eq('perfil', 'delivery');

    return { data, error };
  }

  async leerMensajesChat(): Promise<MensajeChat[]> {
    const { data } = await this.supabase
      .from('chat_delivery')
      .select(
        `
        id,
        created_at,
        id_usuario,
        id_pedido,
        respuesta_id_cliente,
        mensaje,
        respondido,
        usuario:usuarios(*),
        pedido:delivery(*)
        `
      )
      .order('created_at', { ascending: true });

    return data || [];
  }

  async leerMensajesChatCliente(id: string): Promise<MensajeChat[]> {
    const { data } = await this.supabase
      .from('chat_delivery')
      .select(
        `
        id,
        created_at,
        id_usuario,
        respuesta_id_cliente,
        mensaje,
        respondido,
        usuario:usuarios(*)
        `
      )
      .or(`id_usuario.eq."${id}",respuesta_id_cliente.eq."${id}"`)
      .order('created_at', { ascending: true });

    return data || [];
  }

  async enviarMensajeCliente(
    idCliente: string,
    mensaje: string,
    idPedido?: number
  ) {
    const { error } = await this.supabase.from('chat_delivery').insert([
      {
        id_usuario: idCliente,
        mensaje: mensaje,
        id_pedido: idPedido || null,
      },
    ]);

    return error;
  }

  async enviarMensajeDelivery(
    idDelivery: string,
    idCliente: string,
    mensaje: string
  ) {
    const { error } = await this.supabase.from('chat_delivery').insert([
      {
        id_usuario: idDelivery,
        mensaje: mensaje,
        respuesta_id_cliente: idCliente,
      },
    ]);

    return error;
  }

  async actualizarConsultasRespondidas(idCliente: string) {
    const { error } = await this.supabase
      .from('chat_delivery')
      .update({ respondido: true })
      .eq('id_usuario', idCliente);

    return error;
  }

  async buscarPedidoPorId(idPedido: number): Promise<PedidoDelivery | null> {
    const { data, error } = await this.supabase
      .from('delivery')
      .select('*')
      .eq('id', idPedido);

    if (!data || data.length == 0) {
      return null;
    }

    return data[0] as PedidoDelivery;
  }
}
