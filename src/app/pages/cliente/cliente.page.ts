import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { ClienteStateService } from '../../services/cliente-state';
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
import { ChatClienteDeliveryComponent } from 'src/app/components/chat-cliente-delivery/chat-cliente-delivery.component';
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
    ChatClienteDeliveryComponent,
  ],
})
export class ClientePage {
  auth = inject(AuthService);
  router = inject(Router);
  clienteState = inject(ClienteStateService);
  comunicacionService = inject(ComunicacionComponentesService);

  botones = {
    verOpiniones: false,
    verMenu: false,
    verChatConsultas: false,
    verJuegos: false,
  };

  constructor() {
    addIcons({ closeOutline });
    this.clienteState.getEstado().subscribe((estado) => {
      switch (estado) {
        case 'inicio-sesion':
          this.botones = {
            verOpiniones: false,
            verMenu: false,
            verChatConsultas: false,
            verJuegos: false,
          };
          break;

        case 'lista-espera':
          this.botones = {
            verOpiniones: true,
            verMenu: false,
            verChatConsultas: false,
            verJuegos: false,
          };
          break;

        case 'mesa-asignada':
          this.botones = {
            verOpiniones: true,
            verMenu: false,
            verChatConsultas: false,
            verJuegos: false,
          };
          break;

        case 'mesa-ocupada':
          this.botones = {
            verOpiniones: true,
            verMenu: true,
            verChatConsultas: true,
            verJuegos: false,
          };
          break;

        case 'pedido-realizado':
          this.botones = {
            verOpiniones: true,
            verMenu: true,
            verChatConsultas: true,
            verJuegos: false,
          };
          break;

        case 'pedido-confirmado':
          this.botones = {
            verOpiniones: true,
            verMenu: false,
            verChatConsultas: true,
            verJuegos: true,
          };
          break;

        case 'pedido-entregado':
          this.botones = {
            verOpiniones: true,
            verMenu: false,
            verChatConsultas: true,
            verJuegos: true,
          };
          break;
      }
    });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  async cerrarSesion() {
    await this.auth.cerrarSesion();
    this.clienteState.setEstado('inicio-sesion');
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }

  cerrarChatCliente() {
    this.comunicacionService.setChatClienteAbierto(false);
  }

  abrirChatClienteDelivery() {
    this.comunicacionService.setChatClienteDeliveryAbierto(true);
  }

  cerrarChatClienteDelivery() {
    this.comunicacionService.setChatClienteDeliveryAbierto(false);
  }
}
