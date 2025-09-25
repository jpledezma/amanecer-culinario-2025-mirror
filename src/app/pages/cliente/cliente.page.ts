import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { Router } from '@angular/router';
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
} from '@ionic/angular/standalone';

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
  ],
})
export class ClientePage {
  auth = inject(AuthService);
  router = inject(Router);
  constructor() {
    addIcons({ closeOutline });
  }

  cerrarSesion() {
    this.auth.cerrarSesion();
  }

  verSitio(pagina: string){
    this.router.navigate([`/${pagina}`]);
  }
}
