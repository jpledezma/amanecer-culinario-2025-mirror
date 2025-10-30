import { Component, inject } from '@angular/core';
import {
  IonAccordion,
  IonAccordionGroup,
  IonItem,
  IonCard,
  IonHeader,
  IonToolbar,
  IonInput,
  IonInputPasswordToggle,
  IonContent,
  IonText,
  IonTitle,
  IonButton,
  IonList,
  IonRadio,
  IonRadioGroup,
  IonLabel,
  IonFooter,
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import {
  FormControl,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { PushNotificationsService } from 'src/app/services/push-notifications';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  // ionic module no funciona para el accordion,
  // hay que importar cada componente individual
  imports: [
    IonContent,
    CommonModule,
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonCard,
    IonHeader,
    IonToolbar,
    IonInput,
    IonInputPasswordToggle,
    IonText,
    IonTitle,
    IonList,
    IonLabel,
    IonRadio,
    IonRadioGroup,
    IonButton,
    IonFooter,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    SpinnerComponent,
  ],
})
export class LoginPage {
  authService = inject(AuthService);
  router = inject(Router);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);

  rolSeleccionado: number | null = null;
  loginInvalido = false;
  mostrarSpinner = false;

  form: FormGroup;

  accesosRapidos = [
    { nombre: 'Dueño', correo: 'juan@email.com', contraseña: 'juan123' },
    {
      nombre: 'Supervisor',
      correo: 'lourdes@email.com',
      contraseña: 'lula123',
    },
    { nombre: 'Cocinero', correo: 'diego@email.com', contraseña: 'diego123' },
    {
      nombre: 'Bartender',
      correo: 'joaquin@email.com',
      contraseña: 'joaquin123',
    },
    { nombre: 'Mozo', correo: 'cristian@email.com', contraseña: 'cristian123' },
    { nombre: 'Maître', correo: 'pedro@email.com', contraseña: 'pedro123' },
    { nombre: 'Cliente', correo: 'lucas@email.com', contraseña: 'lucas123' },
    { nombre: 'Delivery', correo: 'Rodri@email.com', contraseña: '12345678' },
  ];

  constructor() {
    this.form = new FormGroup({
      correo: new FormControl('', [Validators.required]),
      contraseña: new FormControl('', [Validators.required]),
    });
  }

  get correo() {
    return this.form.get('correo')?.value.trim();
  }
  set correo(nuevoCorreo: string) {
    this.form.controls['correo'].setValue(nuevoCorreo);
  }

  get contraseña() {
    return this.form.get('contraseña')?.value.trim();
  }
  set contraseña(nuevaContraseña: string) {
    this.form.controls['contraseña'].setValue(nuevaContraseña);
  }

  async login() {
    this.loginInvalido = false;
    this.mostrarSpinner = true;

    const { usuario, error: errorDB } =
      await this.authService.comprobarEstadoCliente(this.correo);

    if (errorDB) {
      this.uiService.mostrarToast('Ocurrió un error inesperado.', 'error');
      this.mostrarSpinner = false;
      return;
    }

    if (usuario?.perfil === 'cliente_registrado') {
      if (usuario.aprobado === null) {
        this.uiService.mostrarToast('El usuario está pendiente de aprobación');
        this.mostrarSpinner = false;
        return;
      } else if (usuario.aprobado === false) {
        this.uiService.mostrarToast(
          'El usuario fue rechazado. No puede acceder',
          'error'
        );
        this.mostrarSpinner = false;
        return;
      }
    }

    const { error } = await this.authService.iniciarSesion(
      this.correo,
      this.contraseña
    );

    this.mostrarSpinner = false;

    if (error) {
      this.loginInvalido = true;
      this.uiService.mostrarToast('Correo o contraseña incorrectos', 'error');
      return;
    }

    this.authService.registrarTokenPush(this.pushNotifications.token);
    this.router.navigateByUrl('/');
    this.form.reset();
  }

  async loginGoogle() {
    this.mostrarSpinner = true;
    const exito = await this.authService.iniciarSesionGoogle();
    this.mostrarSpinner = false;
    if (!exito) {
      this.uiService.mostrarToast('No se pudo encontrar el usuario', 'error');
      return;
    }

    this.authService.registrarTokenPush(this.pushNotifications.token);
    this.router.navigateByUrl('/');
    this.form.reset();
  }

  cargarInicioRapido() {
    if (this.rolSeleccionado === null) return;
    const datos = this.accesosRapidos[this.rolSeleccionado];
    this.correo = datos.correo;
    this.contraseña = datos.contraseña;
  }

  seleccionarRol(event: Event) {
    const target = event.target as HTMLInputElement;
    const valor = target.value;
    this.rolSeleccionado = Number(valor);
  }
}
