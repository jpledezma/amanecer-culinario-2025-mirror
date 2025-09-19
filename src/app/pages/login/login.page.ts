import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms'; 

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [CommonModule, IonicModule, RouterLink , FormsModule],
})
export class LoginPage {
  auth = inject(AuthService);
  router = inject(Router);

  mensaje = '';
  colorMensaje = 'red';
  rolSeleccionado = ''; 

  accesosRapidos: { [key: string]: { email: string; password: string } } = {
    duenio: { email: 'juan@email.com', password: 'juan123' },
    supervisor: { email: 'lourdes@email.com', password: 'lula123' },
    cocinero: { email: 'diego@email.com', password: 'diego123' },
    bartender: { email: 'joaquin@email.com', password: 'joaquin123' },
    mozo: { email: 'cristian@email.com', password: 'cristian123' },
    maitre: { email: 'pedro@email.com', password: 'pedro123' },
    cliente: { email: 'lucas@email.com', password: 'lucas123' },
  };

 async login() {
  const email = (document.getElementById('correo') as HTMLInputElement).value;
  const password = (document.getElementById('contraseña') as HTMLInputElement).value;

  try {
    const { data, error } = await this.auth.iniciarSesion(email, password);
    if (error || !data.user) {
      this.mensaje = 'Datos inválidos. Intente de nuevo';
      this.colorMensaje = 'red';
      return;
    }

    this.mensaje = 'Inicio de sesión exitoso.';
    this.colorMensaje = 'green';

    setTimeout(() => {
      const userDB = this.auth.userDB(); 
      const perfil = userDB?.perfil;

      const rutasPorPerfil: { [key: string]: string } = {
        dueño: '/duenio',
        supervisor: '/duenio',
        cocinero: '/cocinero',
        bartender: '/bartender',
        mozo: '/mozo',
        maitre: '/maitre',
        clienteR: '/cliente',
      };
      const ruta = rutasPorPerfil[perfil] || '/home';
      this.router.navigate([ruta]);
    }, 1000); 

  } catch (e: any) {
    console.error(e);
    this.mensaje = 'Error inesperado al iniciar sesión';
    this.colorMensaje = 'red';
  }

  (document.getElementById('correo') as HTMLInputElement).value = '';
  (document.getElementById('contraseña') as HTMLInputElement).value = '';
}



  inicioRapido() {
    if (!this.rolSeleccionado) return;

    const cred = this.accesosRapidos[this.rolSeleccionado];
    if (cred) {
      (document.getElementById('correo') as HTMLInputElement).value = cred.email;
      (document.getElementById('contraseña') as HTMLInputElement).value = cred.password;
    }
  }
}
