import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { SupabaseClient } from '@supabase/supabase-js';
import { Plato } from '../interfaces/plato';
import { Bebida } from '../interfaces/bebida';
import { Mesa } from '../interfaces/mesa';
import { Opinion } from '../interfaces/opinion';
import { Cliente } from '../interfaces/cliente';
import { ProductosPedido } from '../interfaces/productos-pedido';
import { MensajeChat } from '../interfaces/mensaje-chat';
import { Usuario } from '../interfaces/usuario';
import { Pedido } from '../interfaces/pedido';
import { Reservas } from '../interfaces/reservas';
import { PushNotificationsService } from './push-notifications';
import { TipoNotificacion } from '../enums/tipo-notificacion';

@Injectable({
  providedIn: 'root',
})
export class DbService {
  authService = inject(AuthService);
  supabase: SupabaseClient;
  pushService = inject(PushNotificationsService);

  constructor() {
    this.supabase = this.authService.supabase;
  }

  async buscarPlatoPorNombre(nombrePlato: string) {
    return await this.supabase
      .from('platos')
      .select('nombre')
      .eq('nombre', nombrePlato);
  }

  async agregarPlato(plato: Plato) {
    const { error } = await this.supabase.from('platos').insert([plato]);
    return error;
  }

  async buscarBebidaPorNombre(nombreBebida: string) {
    return await this.supabase
      .from('bebidas')
      .select('nombre')
      .eq('nombre', nombreBebida);
  }

  async agregarBebida(bebida: Bebida) {
    const { error } = await this.supabase.from('bebidas').insert([bebida]);
    return error;
  }

  async agregarMesa(mesa: Mesa) {
    const { error } = await this.supabase.from('mesas').insert([mesa]);
    return error;
  }

  async obtenerOpiniones(): Promise<Opinion[]> {
    const { data, error } = await this.supabase
      .from('opiniones')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return [];
    }

    return data as Opinion[];
  }

  async obtenerPlatos(): Promise<Plato[]> {
    const { data, error } = await this.supabase.from('platos').select('*');

    if (error) {
      return [];
    }

    return data as Plato[];
  }

  async obtenerBebidas(): Promise<Bebida[]> {
    const { data, error } = await this.supabase.from('bebidas').select('*');

    if (error) {
      return [];
    }

    return data as Bebida[];
  }

  async agregarOpinion(opinion: Opinion): Promise<{ error: any }> {
    const { error } = await this.supabase.from('opiniones').insert([opinion]);
    return { error };
  }

  async agregarPedido(
    userId: string,
    productos: ProductosPedido,
    subtotal: number
  ) {
    const { error } = await this.supabase.from('pedidos').insert([
      {
        id_usuario: userId,
        productos,
        subtotal,
      },
    ]);
    return error;
  }

  async agregarPedidoDelivery(
    userId: string,
    productos: ProductosPedido,
    subtotal: number,
    direccion: [string, number, number]
  ) {
    const { error } = await this.supabase.from('delivery').insert([
      {
        id_usuario: userId,
        productos,
        subtotal,
        direccion,
      },
    ]);
    return error;
  }

  async modificarPedido(
    idPedido: number,
    productos: ProductosPedido,
    subtotal: number
  ) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ productos, subtotal, aprobacion_mozo: null })
      .eq('id', idPedido);

    return error;
  }

  async modificarPedidoDelivery(
    idPedido: number,
    productos: ProductosPedido,
    subtotal: number,
    direccion: [string, number, number]
  ) {
    const { error } = await this.supabase
      .from('delivery')
      .update({ productos, subtotal, aprobacion_mozo: null, direccion })
      .eq('id', idPedido);

    return error;
  }

  async traerClientes(): Promise<{ data: Cliente[] | null; error: any }> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select(
        'created_at, nombre, apellido, dni, email, edad, aprobado, url_foto, mesa'
      )
      .eq('perfil', 'cliente_registrado');

    return { data, error };
  }

  async cambiarEstadoCliente(cliente: Cliente, aceptado: boolean) {
    const { error } = await this.supabase
      .from('usuarios')
      .update({ aprobado: aceptado })
      .eq('email', cliente.email);

    return error;
  }

  async buscarTokenMaitre() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .eq('perfil', 'maitre')
      .single();

    return { data, error };
  }

  async buscarTokensSupervisores() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .or('perfil.eq."dueño",perfil.eq."supervisor"');

    return { data, error };
  }

  async buscarTokenCliente(idUsuario: string) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .eq('id', idUsuario)
      .single();

    return { data, error };
  }

  async traerPedidosUsuario(userId: string) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .select('*')
      .eq('usuario_id', userId)
      .order('created_at', { ascending: false });
    return { data: data as Pedido[] | null, error };
  }

  async agregarListaEspera(usuario_id: string) {
    const { error } = await this.supabase
      .from('lista_espera')
      .insert([{ usuario_id }]);

    return error;
  }

  async traerMesas() {
    const { data, error } = await this.supabase.from('mesas').select('*');
    return { data: data as Mesa[], error };
  }

  async traerListaEspera() {
    const { data, error } = await this.supabase
      .from('lista_espera')
      .select(
        `usuario_id, 
        created_at, 
        usuario:usuarios(nombre, apellido, url_foto, token_push)`
      )
      .order('created_at', { ascending: true });

    return { data, error };
  }

  async asignarMesa(usuarioId: string, numeroMesa: number) {
    const { error: mesaError } = await this.supabase
      .from('mesas')
      .update({ usuario_asignado: usuarioId })
      .eq('numero', numeroMesa);

    const { error: usuarioError } = await this.supabase
      .from('usuarios')
      .update({ mesa: numeroMesa })
      .eq('id', usuarioId);

    const { error: listaError } = await this.supabase
      .from('lista_espera')
      .delete()
      .eq('usuario_id', usuarioId);

    return {
      mesaError,
      usuarioError,
      listaError,
    };
  }

  async buscarMesaAsignada(usuarioId: string) {
    const { data, error } = await this.supabase
      .from('mesas')
      .select('*')
      .eq('usuario_asignado', usuarioId);

    if (!data) {
      return { data: null, error };
    }

    return { data: data[0] as Mesa | null, error };
  }

  async ocuparMesa(idMesa: number) {
    const { error } = await this.supabase
      .from('mesas')
      .update({ ocupada: true })
      .eq('id', idMesa);

    return error;
  }

  async traerProductosPedido(sector: 'bar' | 'cocina') {
    const { data, error } = await this.supabase.from('pedidos').select(
      `
      id,
      created_at,
      ${sector}_listo,
      productos->${sector}, 
      usuario:usuarios(mesa, token_push)
      `
    );

    return { data, error };
  }

  async completarPedido(sector: 'bar' | 'cocina', idPedido: number) {
    let completado;
    if (sector === 'bar') {
      completado = { bar_listo: true };
    } else {
      completado = { cocina_listo: true };
    }

    const { error } = await this.supabase
      .from('pedidos')
      .update(completado)
      .eq('id', idPedido);

    return error;
  }

  async verEstadoPedido(id: number) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .select('cocina_listo, bar_listo, entregado, pago')
      .eq('id', id)
      .single();
    return { data, error };
  }

  async actualizarAprobacionPedido(idPedido: number, estado: boolean) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ aprobacion_mozo: estado })
      .eq('id', idPedido);

    return error;
  }

  async actualizarEntrega(idPedido: number, estado: boolean) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .update({ entregado: estado })
      .eq('id', idPedido);

    return error;
  }

  async confirmarEntregaPedido(idPedido: number) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ entregado: true })
      .eq('id', idPedido)
      .select();

    return error;
  }

  async traerPedidos() {
    const { data, error } = await this.supabase.from('pedidos').select(
      `
      id,
      usuario_id,
      created_at,
      productos,
      subtotal,
      descuento,
      propina,
      cocina_listo,
      bar_listo,
      aprobacion_mozo,
      entregado,
      pago,
      pago_confirmacion,
      usuario:usuarios(*)
      `
    );

    return { error, data: data as Pedido[] | null };
  }

  async AprobacionPedidoDelivery(id: number, estado: boolean, tiempo: number) {
    const { data, error } = await this.supabase
      .from('delivery')
      .update({ aprobado: estado, tiempo: tiempo })
      .eq('id', id);

    return error;
  }

  async traerPedidosDelivery() {
    const { data, error } = await this.supabase
      .from('delivery')
      .select(
        `
      id,
      created_at,
      id_usuario,
      direccion,
      productos,
      subtotal,
      aprobado,
      cocina_listo,
      bar_listo,
      delivery_listo,
      entregado,
      pago,
      confirmacion_pago
    `
      )
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al traer pedidos de delivery:', error.message);
      return { error, data: null };
    }

    // Transformar el JSON si es necesario
    const pedidos = (data ?? []).map((p) => ({
      ...p,
      direccion:
        typeof p.direccion === 'string' ? JSON.parse(p.direccion) : p.direccion,
      productos:
        typeof p.productos === 'string' ? JSON.parse(p.productos) : p.productos,
    }));

    return { error: null, data: pedidos };
  }

  async confirmarPagoMozo(pedido: Pedido) {
    const { error: errorMesa } = await this.supabase
      .from('mesas')
      .update({ usuario_asignado: null, ocupada: false })
      .eq('numero', pedido.usuario?.mesa);

    const { error: errorUsuario } = await this.supabase
      .from('usuarios')
      .update({ mesa: null })
      .eq('id', pedido.usuario?.id);

    const { error: errorPedido } = await this.supabase
      .from('pedidos')
      .update({ pago_confirmacion: true })
      .eq('id', pedido.id);

    return { errorMesa, errorUsuario, errorPedido };
  }

  async actualizarPedidoPago(
    pedidoId: number,
    pago: boolean,
    propina: number = 0
  ) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ pago, propina })
      .eq('id', pedidoId);

    return error;
  }

  async actualizarDescuento(pedidoId: string, descuento: number) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ descuento })
      .eq('id', pedidoId);

    return error;
  }

  async leerMensajesChat(): Promise<MensajeChat[]> {
    const { data, error } = await this.supabase
      .from('chat')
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
      .order('created_at', { ascending: true });

    return data || [];
  }

  async leerMensajesChatCliente(id: string): Promise<MensajeChat[]> {
    const { data, error } = await this.supabase
      .from('chat')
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

  async enviarMensajeCliente(idCliente: string, mensaje: string) {
    const { error } = await this.supabase
      .from('chat')
      .insert([{ id_usuario: idCliente, mensaje: mensaje }]);

    return error;
  }

  async enviarMensajeMozo(idMozo: string, idCliente: string, mensaje: string) {
    const { error } = await this.supabase.from('chat').insert([
      {
        id_usuario: idMozo,
        mensaje: mensaje,
        respuesta_id_cliente: idCliente,
      },
    ]);

    return error;
  }

  async actualizarConsultasRespondidas(idCliente: string) {
    const { error } = await this.supabase
      .from('chat')
      .update({ respondido: true })
      .eq('id_usuario', idCliente);

    return error;
  }

  async buscarUsuario(id: string) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .single();

    return { data: data as Usuario, error };
  }

  async buscarTokensMozos() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .eq('perfil', 'mozo');

    return { data, error };
  }

  async buscarTokensCocineros() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .eq('perfil', 'cocinero');

    return { data, error };
  }

  async buscarTokensBartenders() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .eq('perfil', 'bartender');

    return { data, error };
  }

  async insertarReserva(reserva: {
    id_usuario: string;
    fecha: string;
    confirmada: boolean | null;
    id_mesa: number | null;
    cant_comensales: number;
  }) {
    const { error } = await this.supabase.from('reservas').insert([
      {
        id_usuario: reserva.id_usuario,
        fecha: reserva.fecha,
        confirmada: reserva.confirmada,
        id_mesa: reserva.id_mesa,
        cant_comensales: reserva.cant_comensales,
      },
    ]);

    if (!error) {
      const { data, error: tokenErr } = await this.buscarTokensSupervisores();

      if (!tokenErr && data) {
        for (let usuario of data) {
          if (!usuario.token_push) continue;

          await this.pushService.enviarNotificacion({
            tokenDispositivo: usuario.token_push,
            titulo: 'Nueva reserva pendiente',
            cuerpo: 'Hay una reserva esperando confirmación',
            data: {
              tipo: TipoNotificacion.ReservaPendiente,
            },
          });
        }
      }
    }

    return { error };
  }

  async traerReservasPendientes() {
    const { data, error } = await this.supabase
      .from('reservas')
      .select('*, usuarios(*)')
      .is('confirmada', null)
      .order('fecha', { ascending: true });

    return { data, error };
  }

  async cambiarEstadoReserva(reserva: any, estado: boolean) {
    const { error } = await this.supabase
      .from('reservas')
      .update({ confirmada: estado })
      .eq('id', reserva.id);

    return error;
  }

  async traerMesasDisponibles(comensales: number) {
    const { data, error } = await this.supabase
      .from('mesas')
      .select('*')
      .gte('cantidad_comensales', comensales);
    return { data, error };
  }

  async asignarMesaReserva(idReserva: number, idMesa: number) {
    const { error: err1 } = await this.supabase
      .from('reservas')
      .update({ id_mesa: idMesa })
      .eq('id', idReserva);

    if (err1) return { error: err1 };

    const { error: err2 } = await this.supabase
      .from('mesas')
      .update({ usuario_asignado: null })
      .eq('id', idMesa);

    if (err2) return { error: err2 };

    return { error: null };
  }

  async asignarYConfirmarReserva(
    idReserva: number,
    idMesa: number,
    id_usuario: string,
    fecha: string
  ) {
    // Confirmamos la reserva y asignamos mesa
    const { error: err1 } = await this.supabase
      .from('reservas')
      .update({ id_mesa: idMesa, confirmada: true })
      .eq('id', idReserva);

    if (err1) return { error: err1 };

    // Actualizamos la mesa con datos del cliente
    const { error: err2 } = await this.supabase
      .from('mesas')
      .update({
        fecha_reserva: fecha,
        id_cliente_reserva: id_usuario,
      })
      .eq('id', idMesa);

    if (err2) return { error: err2 };

    return { error: null };
  }
}
