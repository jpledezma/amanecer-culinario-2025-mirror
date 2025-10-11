import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { UiService } from '../../services/ui'; // Agregado para toast (opcional, si lo usas)
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import {
  ClienteStateService,
  EstadoCliente,
} from '../../services/cliente-state';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonMenu,
  IonMenuToggle,
  IonIcon,
  IonRouterOutlet,
  IonFooter,
  IonMenuButton,
  IonModal,
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { ChatClienteComponent } from 'src/app/components/chat-cliente/chat-cliente.component';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-cliente',
  templateUrl: './cliente.page.html',
  styleUrls: ['./cliente.page.scss'],
  standalone: true,
  imports: [
    IonModal,
    IonFooter,
    IonRouterOutlet,
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonMenu,
    IonToolbar,
    IonTitle,
    CommonModule,
    IonMenuToggle,
    IonMenuButton,
    IonRouterOutlet,
    ChatClienteComponent,
  ],
})
export class ClientePage {
  auth = inject(AuthService);
  router = inject(Router);
  clienteState = inject(ClienteStateService);
  ui = inject(UiService); // Opcional: Para mostrar toast al cerrar sesión

  estadoActual: EstadoCliente = 'inicio-sesion';
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  async cerrarSesion() {
    // Agregado: async para await signOut
    try {
      // Llamar al método de cerrar sesión de AuthService (asumiendo que hace signOut)
      await this.auth.cerrarSesion(); // Await para asegurar que Supabase complete el signOut

      // Resetear descuento: Remover la clave completamente (mejor que setear 'false')
      localStorage.removeItem('descuentoGanadoSesion');
      console.log(
        'Sesión cerrada: Descuento de juegos reseteado (puede ganar nuevo al iniciar sesión).'
      );

      // Opcional: Mostrar toast de confirmación
      this.ui.mostrarToast('Sesión cerrada correctamente', 'exito');

      // Cambiar estado y redirigir (opcional: fuerza navegación al login)
      this.estadoActual = 'ingreso-previo';
      this.router.navigateByUrl('/login'); // O la ruta de tu login; ajusta según tu app
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
      this.ui.mostrarToast(
        'Error al cerrar sesión. Intenta de nuevo.',
        'error'
      );
    }
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }

  cerrarChatCliente() {
    this.comunicacionService.setChatClienteAbierto(false);
  }
}
