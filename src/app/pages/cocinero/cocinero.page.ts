import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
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
  IonRouterOutlet,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { AgregarPlatoComponent } from '../../components/forms/agregar-plato/agregar-plato.component';
import { AuthService } from 'src/app/services/auth';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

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
    IonRouterOutlet,
    CommonModule,
    AgregarPlatoComponent,
  ],
})
export class CocineroPage {
  authService = inject(AuthService);
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormPlato() {
    this.comunicacionService.setFormPlatoAbierto(true);
  }

  cerrarFormPlato() {
    this.comunicacionService.setFormPlatoAbierto(false);
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
  }
}
