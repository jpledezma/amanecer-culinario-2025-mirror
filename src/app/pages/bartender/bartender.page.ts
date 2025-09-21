import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { AuthService } from 'src/app/services/auth';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AgregarBebidaComponent } from 'src/app/components/forms/agregar-bebida/agregar-bebida.component';

@Component({
  selector: 'app-bartender',
  templateUrl: './bartender.page.html',
  styleUrls: ['./bartender.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    AgregarBebidaComponent,
  ],
})
export class BartenderPage {
  authService = inject(AuthService);
  router = inject(Router);
  mostrarFormBebida = false;

  constructor() {
    addIcons({ closeOutline });
  }

  abrirFormBebida() {
    this.mostrarFormBebida = true;
  }

  cerrarFormBebida() {
    this.mostrarFormBebida = false;
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
  }
}
