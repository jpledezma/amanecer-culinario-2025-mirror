import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [CommonModule, IonicModule],
})
export class LoginComponent {
  auth = inject(AuthService);
  router = inject(Router);

  mensaje = '';
  colorMensaje = 'red';
  usuarioIniciado = false;

  async login() {
    const email = (document.getElementById('correo') as HTMLInputElement).value;
    const password = (document.getElementById('contraseña') as HTMLInputElement)
      .value;

    try {
      const { data, error } = await this.auth.iniciarSesion(email, password);

      if (error || !data.user) {
        this.mensaje = 'Datos inválidos. Intente de nuevo';
        this.colorMensaje = 'red';
        return;
      }

      this.mensaje = 'Inicio de sesión exitoso.';
      this.colorMensaje = 'green';
      setTimeout(() => this.router.navigate(['/home']), 2000);
    } catch (e: any) {
      console.error(e);
      this.mensaje = 'Error inesperado al iniciar sesión';
      this.colorMensaje = 'red';
    }

    (document.getElementById('correo') as HTMLInputElement).value = '';
    (document.getElementById('contraseña') as HTMLInputElement).value = '';
  }

  async inicioRapido(email: string, password: string) {
    const inputEmail = document.getElementById('correo') as HTMLInputElement;
    const inputPass = document.getElementById('contraseña') as HTMLInputElement;

    if (inputEmail && inputPass) {
      inputEmail.value = email;
      inputPass.value = password;
    }

    try {
      const { data, error } = await this.auth.iniciarSesion(email, password);

      if (error || !data.user) {
        this.mensaje = 'Datos inválidos. Intente de nuevo';
        this.colorMensaje = 'red';
        return;
      }

      this.mensaje = 'Inicio de sesión como invitado exitoso.';
      this.colorMensaje = 'green';
      this.usuarioIniciado = true;

      // Redirige después de 1 segundo
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 1000);
    } catch (e: any) {
      console.error(e);
      this.mensaje = 'Error inesperado al iniciar sesión';
      this.colorMensaje = 'red';
    }

    (document.getElementById('correo') as HTMLInputElement).value = '';
    (document.getElementById('contraseña') as HTMLInputElement).value = '';
  }

  async inicioRapido1() {
    await this.inicioRapido('invitado1@email.com', 'invitado1');
  }
  async inicioRapido2() {
    await this.inicioRapido('invitado2@email.com', 'invitado2');
  }
  async inicioRapido3() {
    await this.inicioRapido('invitado3@email.com', 'invitado3');
  }
}
