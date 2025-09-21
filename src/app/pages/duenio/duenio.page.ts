import { Component, inject, ElementRef, ViewChild } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { ViewEncapsulation } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registro',
  templateUrl: './duenio.page.html',
  styleUrls: ['./duenio.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, IonicModule],
})
export class DuenioPage {
  auth = inject(AuthService);
  @ViewChild('modalContainer', { static: true }) modalContainer!: ElementRef;
  registrando = false;
  mensaje = '';
  colorMensaje = 'red';
  mostrandoFormulario = false;

  toggleFormulario() {
    this.mostrandoFormulario = !this.mostrandoFormulario;
    this.mensaje = '';
  }

  cerrarSesion() {
    this.auth.cerrarSesion();
  }

  constructor(private router: Router) {}

  async registrarEmpleado() {
    if (this.registrando) return;
    this.registrando = true;

    const nombre = (
      document.getElementById('nombre') as HTMLInputElement
    ).value.trim();
    const apellido = (
      document.getElementById('apellido') as HTMLInputElement
    ).value.trim();
    const perfil = (
      document.getElementById('perfil') as HTMLInputElement
    ).value.trim();
    const edadStr = (
      document.getElementById('edad') as HTMLInputElement
    ).value.trim();
    const edad = Number(edadStr);
    const dniStr = (
      document.getElementById('dni') as HTMLInputElement
    ).value.trim();
    const dniNum = Number(dniStr);
    const correo = (
      document.getElementById('correo') as HTMLInputElement
    ).value.trim();
    const contraseña = (
      document.getElementById('contraseña') as HTMLInputElement
    ).value;
    const contraseña2 = (
      document.getElementById('confirmarContraseña') as HTMLInputElement
    ).value;

    if (
      !nombre ||
      !apellido ||
      !edadStr ||
      !correo ||
      !contraseña ||
      !contraseña2 ||
      !dniStr ||
      !perfil
    ) {
      this.registrando = false;
      this.mensaje = 'Completa todos los campos';
      this.colorMensaje = 'red';
      return;
    }

    const nombreApellidoRegex = /^[a-zA-Z\s]+$/;
    if (
      !nombreApellidoRegex.test(nombre) ||
      !nombreApellidoRegex.test(apellido)
    ) {
      this.registrando = false;
      this.mensaje =
        'Los campos de nombre y apellido solo deben contener letras';
      this.colorMensaje = 'red';
      return;
    }

    if (isNaN(edad) || edad < 4 || edad > 99) {
      this.registrando = false;
      this.mensaje = 'La edad debe ser un número entre 4 y 99';
      this.colorMensaje = 'red';
      return;
    }

    if (dniStr.length < 8) {
      this.registrando = false;
      this.mensaje = ' DNI inválido';
      this.colorMensaje = 'red';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      this.registrando = false;
      this.mensaje = ' Correo inválido';
      this.colorMensaje = 'red';
      return;
    }

    if (contraseña.length < 6) {
      this.registrando = false;
      this.mensaje = ' La contraseña debe tener como mínimo 6 caracteres';
      this.colorMensaje = 'red';
      return;
    }

    if (contraseña !== contraseña2) {
      this.registrando = false;
      this.mensaje = 'Las contraseñas ingresadas no son iguales';
      this.colorMensaje = 'red';
      return;
    }

    /*
    try {
      const { data: usuariosExistentes, error } = await this.auth.tablausuarios
        .select('email')
        .eq('email', correo)
        .limit(1);

      if (error) throw error;
      if (usuariosExistentes && usuariosExistentes.length > 0) {
        this.mensaje = ' Correo ya registrado';
        this.colorMensaje = 'red';
        this.registrando = false;
        return;
      }

      const res = await this.auth.crearCuenta(
        correo,
        contraseña,
        nombre,
        apellido,
        edad,
        dniNum,
        perfil
      );

      if (res.error) {
        this.mostrarMensaje(
          'Error al crear la cuenta: ' + res.error.message,
          'danger'
        );
        this.registrando = false;
        return;
      }

      if (!res.data?.user) {
        this.mostrarMensaje('Error al crear la cuenta', 'danger');
        this.registrando = false;
        return;
      }

      await this.auth.iniciarSesion(correo, contraseña);
      this.mensaje = 'Registro exitoso.';
      this.colorMensaje = 'green';
      setTimeout(() => this.router.navigate(['/home']), 2000);
    } catch (e: any) {
      console.error('Error inesperado:', e);
      this.mostrarMensaje('Error al crear la cuenta.', 'danger');
    } finally {
      this.registrando = false;
    }
    */
  }

  mostrarMensaje(mensaje: string, tipo: 'danger' | 'success') {
    this.modalContainer.nativeElement.innerHTML = `<p class="text-center text-${tipo} mt-4">${mensaje}</p>`;
  }
}
