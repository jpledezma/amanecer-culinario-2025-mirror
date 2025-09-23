import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonMenu,
  IonMenuToggle,
  IonMenuButton,
  IonIcon,
  IonFooter,
  IonRouterOutlet,
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cliente',
  templateUrl: './cliente.page.html',
  styleUrls: ['./cliente.page.scss'],
  standalone: true,
  imports: [
    IonFooter,
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    CommonModule,
    IonMenu,
    IonMenuToggle,
    IonMenuButton,
    IonRouterOutlet,
  ],
})
export class ClientePage {
  auth = inject(AuthService);
  router = inject(Router);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  cerrarSesion() {
    this.auth.cerrarSesion();
  }
}
