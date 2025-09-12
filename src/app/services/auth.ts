import { Injectable, inject, signal } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  supabase: SupabaseClient;
  user = signal<User | null>(null);
  userDB = signal<any | null>(null);
  router = inject(Router);
  tablausuarios: any;

  constructor() {
    this.supabase = createClient(
      'https://bbpsclylfbwqvyigcpja.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJicHNjbHlsZmJ3cXZ5aWdjcGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1MDM0OTUsImV4cCI6MjA3MjA3OTQ5NX0.4DQOalKHU6vyuK43pZUPDbfUHAqZxl2jAs5uwEJpZms'
    );

    this.tablausuarios = this.supabase.from('usuarios');

    this.supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        this.user.set(session.user);

        // Evitamos select con '*', listamos los campos explícitamente
        this.tablausuarios
          .select('id,nombre,apellido,edad,email,dni,perfil')
          .eq('id', session.user.id)
          .single()
          .then((res: any) => {
            this.userDB.set(res.data);
          })
          .catch((err: Error) => {
            console.error(err.message);
          });
      } else {
        this.user.set(null);
        this.userDB.set(null);
      }
    });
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
    const { data, error } = await this.tablausuarios.insert([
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
    return await this.supabase.auth.signInWithPassword({ email, password });
  }

  async cerrarSesion() {
    const { error } = await this.supabase.auth.signOut();
    if (error) console.error(error.message);
    else this.router.navigate(['/inicio']);
  }
}
