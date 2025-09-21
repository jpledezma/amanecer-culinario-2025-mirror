import { Injectable, inject, signal } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  supabase: SupabaseClient;
  userDB = signal<any | null>(null);
  router = inject(Router);
  tablausuarios: any;

  constructor() {
    this.supabase = createClient(
      'https://bbpsclylfbwqvyigcpja.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJicHNjbHlsZmJ3cXZ5aWdjcGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1MDM0OTUsImV4cCI6MjA3MjA3OTQ5NX0.4DQOalKHU6vyuK43pZUPDbfUHAqZxl2jAs5uwEJpZms'
    );
    this.tablausuarios = this.supabase.from('usuarios');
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

  async checkSession() {
    const sessionInfo = await this.supabase.auth.getSession();
    const session = sessionInfo.data.session;
    await this.setUserDb(session);

    return session;
  }

  async crearCuenta(
    correo: string,
    contraseña: string,
    nombre: string,
    apellido: string,
    edad: number,
    dni: number,
    perfil: string
  ) {
    const { data, error } = await this.supabase.auth.signUp({
      email: correo,
      password: contraseña,
    });

    if (error) {
      console.error('Error al crear la cuenta en Auth:', error.message);
      return { data: null, error };
    }

    if (data.user) {
      // Insertamos usuario en la tabla con RLS deshabilitado o usando un 'service_role' si es necesario
      const resDB = await this.crearUsuarioDB(
        data.user.id,
        correo,
        nombre,
        apellido,
        edad,
        dni,
        perfil
      );
      if (resDB.error) {
        console.error('Error insertando en tabla usuarios:', resDB.error);
      } else {
        console.log('Usuario insertado correctamente en la tabla:', resDB.data);
      }
    }

    return { data, error };
  }

  private async crearUsuarioDB(
    uid: string,
    email: string,
    nombre: string,
    apellido: string,
    edad: number,
    dni: number,
    perfil: string
  ) {
    // Lista explícita de campos y valores
    const { data, error } = await this.supabase.from('usuarios').insert([
      {
        id: uid,
        nombre,
        apellido,
        edad,
        email,
        dni,
        perfil,
      },
    ]);

    if (error) console.error('Error insertando usuario en DB:', error.message);
    return { data, error };
  }

  async iniciarSesion(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    await this.setUserDb(data.session);
    return { data, error };
  }

  async cerrarSesion() {
    await this.supabase.auth.signOut();
    this.userDB.set(null);
    this.router.navigateByUrl('/');
  }
}
