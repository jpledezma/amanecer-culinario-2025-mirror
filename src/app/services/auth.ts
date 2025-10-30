import { Injectable, inject, signal } from '@angular/core';
import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { SocialLogin } from '@capgo/capacitor-social-login';
import { Router } from '@angular/router';
import { Usuario } from '../interfaces/usuario';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  supabase: SupabaseClient;
  userDB = signal<Usuario | null>(null);
  router = inject(Router);

  constructor() {
    this.supabase = createClient(
      'https://bbpsclylfbwqvyigcpja.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJicHNjbHlsZmJ3cXZ5aWdjcGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1MDM0OTUsImV4cCI6MjA3MjA3OTQ5NX0.4DQOalKHU6vyuK43pZUPDbfUHAqZxl2jAs5uwEJpZms'
    );
  }

  private async setUserDb(session: any) {
    if (!session) {
      this.userDB.set(null);
      return;
    }

    const res = await this.supabase
      .from('usuarios')
      .select()
      .eq('id', session.user.id)
      .single();

    this.userDB.set(res.data);
  }

  get userId(): string | null {
    return this.userDB()?.id ?? null;
  }

  async checkSession() {
    const sessionInfo = await this.supabase.auth.getSession();
    const session = sessionInfo.data.session;
    await this.setUserDb(session);

    return session;
  }

  async comprobarExistencia(email: string, dni: number = 0) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('*')
      .or(`email.eq."${email}",dni.eq.${dni}`);

    return { coincidencias: data?.length, error };
  }

  async comprobarEstadoCliente(email: string) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .select('aprobado, perfil')
      .eq('email', email);

    return {
      usuario: data ? data[0] : null,
      error: error,
    };
  }
  async obtenerValorPerfil() {
    const {
      data: { user },
      error: authError,
    } = await this.supabase.auth.getUser();

    if (authError || !user) {
      console.error(
        'Error de autenticación o no hay usuario logueado:',
        authError?.message
      );
      return null;
    }

    const { data: perfilData, error: perfilError } = await this.supabase
      .from('usuarios')
      .select('perfil')
      .eq('id', user.id)
      .single();

    if (perfilError) {
      console.error(
        'Error al obtener la columna "perfil":',
        perfilError.message
      );
      return null;
    }
    return perfilData.perfil;
  }

  async crearCuenta(
    correo: string,
    contraseña: string,
    nombre: string,
    apellido: string,
    edad: number,
    dni: number,
    urlFoto: string,
    desdeCliente: boolean = true,
    perfil: string = 'cliente_registrado',
    cuil: number | null = null
  ) {
    let sesionActual: Session | null = null;

    if (!desdeCliente) {
      // guardar la sesion actual
      const { data: dataSesion } = await this.supabase.auth.getSession();
      sesionActual = dataSesion.session;
    }

    const { data, error: errorAuth } = await this.supabase.auth.signUp({
      email: correo,
      password: contraseña,
    });

    if (errorAuth) {
      return errorAuth;
    }

    const { error: errorDB } = await this.supabase.from('usuarios').insert({
      id: data.user!.id,
      nombre,
      apellido,
      edad,
      email: correo,
      dni,
      url_foto: urlFoto,
      perfil,
      cuil,
    });

    if (errorDB) {
      if (sesionActual) {
        // volver a setear la sesion del admin / maitre
        await this.supabase.auth.setSession({
          access_token: sesionActual?.access_token,
          refresh_token: sesionActual?.refresh_token,
        });
      }
      return errorDB;
    }

    await this.supabase.auth.signOut();

    if (sesionActual) {
      // volver a setear la sesion del admin / maitre
      await this.supabase.auth.setSession({
        access_token: sesionActual?.access_token,
        refresh_token: sesionActual?.refresh_token,
      });
    }

    return null;
  }

  async crearClienteAnonimo(
    nombre: string,
    apellido: string,
    url_foto: string
  ) {
    const { data, error } = await this.supabase
      .from('usuarios')
      .insert([
        {
          nombre,
          apellido,
          url_foto,
          perfil: 'cliente_anonimo',
        },
      ])
      .select();

    let sinDatosCreados = false;

    if (data && data[0]) {
      const usuarioCreado = data[0] as Usuario;
      this.userDB.set(usuarioCreado);
    } else {
      sinDatosCreados = true;
    }

    return { error, sinDatosCreados };
  }

  async iniciarSesion(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    await this.setUserDb(data.session);
    return { data, error };
  }

  async iniciarSesionGoogle(): Promise<boolean> {
    let email: string | null = null;
    try {
      const res = await SocialLogin.login({ provider: 'google', options: {} });
      if (res.result.responseType === 'online') {
        email = res.result.profile.email;
      }
    } catch (_) {}

    if (email === null) {
      return false;
    }

    const { data, error } = await this.supabase
      .from('usuarios')
      .select('*')
      .eq('email', email);

    if (error || !data || data.length === 0) {
      return false;
    }

    const usuario = data[0];

    this.userDB.set(usuario);
    localStorage.setItem('usuario_anonimo', JSON.stringify(usuario));

    return true;
  }

  async cerrarSesion() {
    await this.removerTokenPush();
    await this.supabase.auth.signOut();
    localStorage.removeItem('usuario_anonimo');
    this.userDB.set(null);
    this.router.navigateByUrl('/');
    try {
      SocialLogin.logout({ provider: 'google' });
    } catch (_) {}
  }

  async registrarTokenPush(tokenPush: string | null) {
    const { error } = await this.supabase
      .from('usuarios')
      .update({ token_push: tokenPush })
      .eq('id', this.userDB()?.id);

    return error;
  }

  async removerTokenPush() {
    const { error } = await this.supabase
      .from('usuarios')
      .update({ token_push: null })
      .eq('id', this.userDB()?.id);

    return error;
  }
}
