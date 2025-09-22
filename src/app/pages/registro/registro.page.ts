import { Component, inject, ElementRef, ViewChild } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { ViewEncapsulation } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    IonicModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    SpinnerComponent,
  ],
})
export class RegistroPage {
  authService = inject(AuthService);
  router = inject(Router);

  registroFallido = false;
  msjRegistroFallido = '';
  mostrarSpinner = false;

  form: FormGroup;

  constructor() {
    const controlContraseña = new FormControl('', [
      Validators.required,
      Validators.minLength(8),
    ]);
    this.form = new FormGroup({
      nombre: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      apellido: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-ZñÑ][a-zA-ZñÑ ]*'),
      ]),
      edad: new FormControl('', [
        Validators.required,
        Validators.min(18),
        Validators.max(99),
      ]),
      dni: new FormControl('', [
        Validators.required,
        Validators.min(1_000_000),
        Validators.max(99_999_999),
      ]),
      correo: new FormControl('', [Validators.required, Validators.email]),
      contraseña: controlContraseña,
      confirmarContraseña: new FormControl('', [
        Validators.required,
        this.validarCoincidenciaContraseña(controlContraseña),
      ]),
    });
  }

  get nombre(): string {
    return this.form.get('nombre')?.value.trim();
  }

  get apellido(): string {
    return this.form.get('apellido')?.value.trim();
  }

  get correo(): string {
    return this.form.get('correo')?.value.trim();
  }

  get edad(): number {
    return Number(this.form.get('edad')?.value);
  }

  get dni(): number {
    return Number(this.form.get('dni')?.value);
  }

  get contraseña(): string {
    return this.form.get('contraseña')?.value;
  }

  get confirmarContraseña(): string {
    return this.form.get('confirmarContraseña')?.value;
  }

  async registrarUsuario() {
    this.registroFallido = false;
    this.mostrarSpinner = true;
    const error = await this.authService.crearCuenta(
      this.correo,
      this.contraseña,
      this.nombre,
      this.apellido,
      this.edad,
      this.dni
    );

    this.mostrarSpinner = false;

    if (error) {
      this.registroFallido = true;
      if (error.code === 'user_already_exists') {
        this.msjRegistroFallido = 'El usuario ya existe';
      } else {
        this.msjRegistroFallido =
          'No se pudo registrar. Ocurrió un error inesperado';
      }

      // mostrar toast
      return;
    }

    this.form.reset();
    this.router.navigateByUrl('/');
  }

  validarCoincidenciaContraseña(passwordControl: FormControl): ValidatorFn {
    return function (control: AbstractControl): ValidationErrors | null {
      const passwordsMatch = control.value === passwordControl.value;
      if (passwordsMatch) {
        return null;
      } else {
        return { passwordsDoNotMatch: true };
      }
    };
  }
}
