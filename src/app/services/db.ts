import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { SupabaseClient } from '@supabase/supabase-js';
import { Plato } from '../interfaces/plato';
import { Bebida } from '../interfaces/bebida';
import { Mesa } from '../interfaces/mesa';
import { Opinion } from '../interfaces/opinion';
import { Cliente } from '../interfaces/cliente';
import { UiService } from './ui';
import { ProductosPedido } from '../interfaces/productos-pedido';
import { MensajeChat } from '../interfaces/mensaje-chat';
import { Usuario } from '../interfaces/usuario';

@Injectable({
  providedIn: 'root',
})
export class DbService {
  authService = inject(AuthService);
  supabase: SupabaseClient;
  ui = inject(UiService);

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

  async agregarUsuarioAnonimo(usuario: { nombre: string; url_foto: string }) {
    const { error } = await this.supabase.from('usuarios').insert([
      {
        nombre: usuario.nombre,
        url_foto: usuario.url_foto,
        perfil: 'ClienteA',
      },
    ]);
    return error;
  }

  async buscarMesaPorNombre(NumeroMesa: number) {
    return await this.supabase
      .from('mesas')
      .select('numero')
      .eq('numero', NumeroMesa);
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

  async traerClientes(): Promise<{ data: Cliente[] | null; error: any }> {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select(
        'created_at, nombre, apellido, dni, email, edad, aprobado, url_foto, mesa'
      )
      .eq('perfil', 'clienteR');

    return { data, error };
  }

  async cambiarEstadoCliente(cliente: Cliente, aceptado: boolean) {
    const { error } = await this.supabase
      .from('usuarios')
      .update({ aprobado: aceptado })
      .eq('email', cliente.email);

    return error;
  }

  async buscarTokensSupervisores() {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('token_push')
      .or('perfil.eq."dueño",perfil.eq."supervisor"');

    return { data, error };
  }

  async traerPedidosUsuario(userId: string) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .select('*')
      .eq('usuario_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  }

  async agregarListaEspera() {
    const user = this.authService.userDB();
    if (!user) {
      this.ui.mostrarToast('Usuario no logueado', 'error');
      return;
    }

    const { data, error: fetchError } = await this.supabase
      .from('lista_espera')
      .select('*')
      .eq('id', user.id);

    if (fetchError) {
      this.ui.mostrarToast('Error al consultar la lista', 'error');
      return;
    }

    if (data && data.length > 0) {
      this.ui.mostrarToast('Ya estás en la lista de espera', 'info');
      return;
    }

    // Insertamos el registro si no estaba
    const { error: insertError } = await this.supabase
      .from('lista_espera')
      .insert([
        {
          id: user.id,
          created_at: new Date().toISOString(),
        },
      ]);

    if (insertError) {
      this.ui.mostrarToast('Error al agregar a la lista de espera', 'error');
    } else {
      this.ui.mostrarToast(
        'Agregado a la lista de espera correctamente',
        'exito'
      );
    }
  }

  async getMesas() {
    const { data, error } = await this.supabase.from('mesas').select('*');

    if (error) {
      console.error('Error cargando mesas:', error);
      return [];
    }
    return data;
  }

  async getMesasDisponibles() {
    const { data, error } = await this.supabase
      .from('mesas')
      .select('*')
      .is('usuarioAsignado', null); // 🔹 Filtra las mesas sin usuario asignado

    if (error) {
      console.error('Error cargando mesas disponibles:', error);
      return [];
    }

    return data;
  }

  async traerListaEspera() {
    const { data, error } = await this.supabase
      .from('lista_espera')
      .select('id, created_at')
      .order('created_at', { ascending: true });

    return { data, error };
  }

  async asignarMesa(id: string, numeroMesa: number) {
    console.log(id);
    console.log(numeroMesa);
    try {
      const { data, error } = await this.supabase
        .from('usuarios')
        .update({ mesa: numeroMesa })
        .eq('id', id);

      const { data: mesaData, error: mesaError } = await this.supabase
        .from('mesas')
        .update({ usuarioAsignado: id })
        .eq('numero', numeroMesa);
      if (error) {
        console.error('Error al actualizar la mesa:', error);
        return false;
      }

      console.log('Usuario actualizado:', data);
      console.log(id);
      console.log('Usuario actualizado:', mesaData);
      return true;
    } catch (mesaError) {
      console.error('Error inesperado:', mesaError);
      return false;
    }
  }

  async verificarMesaAsignadaPorId(usuarioId: string) {
    try {
      const { data, error } = await this.supabase
        .from('usuarios')
        .select('mesa')
        .eq('id', usuarioId)
        .single();

      if (error) throw error;

      // Si mesa es null → no tiene mesa asignada
      if (!data || data.mesa === null) {
        return { tieneMesa: false, mesa: null };
      }

      // Si mesa tiene valor → devolver número
      console.log(data.mesa);
      return { tieneMesa: true, mesa: data.mesa };
    } catch (err) {
      console.error('Error al verificar mesa asignada por ID:', err);
      return { tieneMesa: false, mesa: null };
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

  async actualizarAprobacionMozo(idPedido: number, estado: boolean) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .update({ aprobacion_mozo: estado })
      .eq('id', idPedido)
      .select();

    if (error) {
      console.error('Error al actualizar aprobación del mozo:', error);
      return null;
    }

    console.log('Aprobación actualizada:', data);
    return data;
  }

  async actualizarEntregaMozo(idPedido: number, estado: boolean) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .update({ entregado: estado })
      .eq('id', idPedido)
      .select();

    if (error) {
      console.error('Error al actualizar aprobación del mozo:', error);
      return null;
    }

    console.log('Aprobación actualizada:', data);
    return data;
  }

  async clienteConfirmaEntrega(idPedido: number, estado: boolean) {
    const { data, error } = await this.supabase
      .from('pedidos')
      .update({ ConfirmacionCliente: estado })
      .eq('id', idPedido)
      .select();

    if (error) {
      console.error('Error al actualizar aprobación del mozo:', error);
      return null;
    }

    console.log('Aprobación actualizada:', data);
    return data;
  }

  async verPedidosMozo() {
    const { data, error } = await this.supabase
      .from('pedidos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al traer pedidos:', error);
      return []; // <- importante: devuelve algo predecible aunque falle
    }
    console.log(data);
    return data.map((p) => ({
      ...p,
      productos:
        typeof p.productos === 'string' ? JSON.parse(p.productos) : p.productos, // si ya es objeto, lo deja igual
    }));
  }

  async actualizarPedidoPago(pedidoId: string, pago: boolean) {
    const { error } = await this.supabase
      .from('pedidos')
      .update({ pago })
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
}
