import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonMenuToggle,
  IonIcon,
  IonMenu,
  IonMenuButton,
  IonRouterOutlet,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-delivery',
  templateUrl: './delivery.page.html',
  styleUrls: ['./delivery.page.scss'],
  standalone: true,
  imports: [
    IonRouterOutlet,
    IonIcon,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonMenuToggle,
    IonMenu,
    IonMenuButton,
  ],
})
export class DeliveryPage {
  ngOnInit() {}
  authService = inject(AuthService);
  router = inject(Router);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
  }
}
