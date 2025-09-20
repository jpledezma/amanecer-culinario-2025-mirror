import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonMenu,
  IonMenuButton,
  IonMenuToggle,
  IonIcon,
  IonModal,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { AgregarPlatoComponent } from '../../components/forms/agregar-plato/agregar-plato.component';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-cocinero',
  templateUrl: './cocinero.page.html',
  styleUrls: ['./cocinero.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonMenuToggle,
    IonButton,
    IonMenu,
    IonMenuButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonModal,
    CommonModule,
    FormsModule,
    AgregarPlatoComponent,
    RouterLink,
  ],
})
export class CocineroPage {
  authService = inject(AuthService);
  router = inject(Router);
  mostrarFormPlato = false;
  constructor() {
    addIcons({ closeOutline });
  }

  abrirFormPlato() {
    this.mostrarFormPlato = true;
  }

  cerrarFormPlato() {
    this.mostrarFormPlato = false;
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigateByUrl('inicio');
  }
}
