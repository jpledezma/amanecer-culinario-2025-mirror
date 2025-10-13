import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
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

  estadoActual: EstadoCliente = 'inicio-sesion';
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
    this.clienteState.getEstado().subscribe((estado) => {
      this.estadoActual = estado;
    });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  cerrarSesion() {
    this.clienteState.setEstado('inicio-sesion');
    localStorage.removeItem('descuentoGanadoSesion');
    this.auth.cerrarSesion();
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }

  cerrarChatCliente() {
    this.comunicacionService.setChatClienteAbierto(false);
  }
}
