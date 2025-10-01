import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { SupabaseClient } from '@supabase/supabase-js';
import { Plato } from '../interfaces/plato';
import { Bebida } from '../interfaces/bebida';
import { Mesa } from '../interfaces/mesa';
import { Opinion } from '../interfaces/opinion';
import { Cliente } from '../interfaces/cliente';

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
        'created_at, nombre, apellido, dni, email, edad, aprobado, url_foto'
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
}
