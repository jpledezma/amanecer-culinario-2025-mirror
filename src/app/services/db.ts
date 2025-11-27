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
import { Reserva } from '../interfaces/reserva';

@Injectable({
  providedIn: 'root',
})
export class DbService {
  authService = inject(AuthService);
  supabase: SupabaseClient;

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
        usuario_id: userId,
        productos,
        subtotal,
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

  async buscarReserva(usuarioId: string) {
    const { data, error } = await this.supabase
      .from('reservas')
      .select('fecha, mesa:mesas(id, numero)')
      .eq('id_usuario', usuarioId)
      .eq('confirmada', true);

    if (error || !data || data.length == 0) {
      return { data: null, error: error };
    }

    const ultimaReserva = data[data.length - 1];
    return { data: ultimaReserva };
  }

  async ocuparMesa(idMesa: number, idUsuario?: string) {
    if (idUsuario) {
      const { error, data } = await this.supabase
        .from('mesas')
        .update({
          ocupada: true,
          usuario_asignado: idUsuario,
        })
        .eq('id', idMesa)
        .select();

      const numeroMesa = data && data[0] ? data[0].numero : 0;

      const { error: errorUsuario } = await this.supabase
        .from('usuarios')
        .update({ mesa: numeroMesa })
        .eq('id', idUsuario);

      return error || errorUsuario;
    } else {
      const { error } = await this.supabase
        .from('mesas')
        .update({ ocupada: true })
        .eq('id', idMesa);

      return error;
    }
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
      .eq('id', idPedido);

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

  async pagarCuenta(pedidoId: number, propina: number = 0) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ pago: true, propina })
      .eq('id', pedidoId);

    return error;
  }

  async actualizarDescuento(pedidoId: number, descuento: number) {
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

  async crearReserva(
    id_usuario: string,
    fecha: string,
    cant_comensales: number
  ) {
    const { error } = await this.supabase.from('reservas').insert([
      {
        id_usuario: id_usuario,
        fecha: fecha,
        cant_comensales: cant_comensales,
      },
    ]);

    return error;
  }

  async traerReservasPendientes() {
    const { data, error } = await this.supabase
      .from('reservas')
      .select('*, usuario:usuarios(*)')
      .is('confirmada', null)
      .gt('fecha', new Date().toISOString())
      .order('fecha', { ascending: true });

    return { data: data as Reserva[], error };
  }

  async traerReservasAprobadas() {
    const { data, error } = await this.supabase
      .from('reservas')
      .select('*, usuario:usuarios(*)')
      .eq('confirmada', true)
      .gt('fecha', new Date().toISOString());

    return { data: (data as Reserva[]) || null, error };
  }

  async traerReservasPorUsuario(idUsuario: string) {
    const { data, error } = await this.supabase
      .from('reservas')
      .select('*')
      .eq('id_usuario', idUsuario)
      .or('confirmada.is.null,confirmada.eq.true')
      .gt('fecha', new Date().toISOString());

    return { data: (data as Reserva[]) || null, error };
  }

  async traerMesasCompatibles(comensales: number) {
    const { data, error } = await this.supabase
      .from('mesas')
      .select('*')
      .gte('cantidad_comensales', comensales);
    return { data: (data as Mesa[]) || null, error };
  }

  async rechazarReserva(reserva: Reserva) {
    const { error } = await this.supabase
      .from('reservas')
      .update({ confirmada: false })
      .eq('id', reserva.id);

    return error;
  }

  async aprobarReserva(reserva: Reserva, mesa: Mesa) {
    const { error } = await this.supabase
      .from('reservas')
      .update({ confirmada: true, id_mesa: mesa.id })
      .eq('id', reserva.id);

    return error;
  }

  async buscarMesasReservadas() {
    const _45_MINUTOS = 1000 * 60 * 45;
    const hace45Minutos = new Date(Date.now() - _45_MINUTOS);
    const dentroDe45Minutos = new Date(Date.now() + _45_MINUTOS);
    const { data, error } = await this.supabase
      .from('reservas')
      .select('id_mesa')
      .eq('confirmada', true)
      .gte('fecha', hace45Minutos.toISOString())
      .lte('fecha', dentroDe45Minutos.toISOString());

    return { data, error };
  }
}
