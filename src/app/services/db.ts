import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { SupabaseClient } from '@supabase/supabase-js';
import { Plato } from '../interfaces/plato';
import { Bebida } from '../interfaces/bebida';
import { Mesa } from '../interfaces/mesa';
import { Opinion } from '../interfaces/opinion';
import { Cliente } from '../interfaces/cliente';
import { UiService } from './ui';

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
    solicitado: { pedido: string[] },
    total: number
  ) {
    const { error } = await this.supabase.from('pedidos').insert([
      {
        id: userId,
        pedido: solicitado.pedido,
        total: total,
        estado: 'Pendiente',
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
      .eq('id', userId)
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
}
