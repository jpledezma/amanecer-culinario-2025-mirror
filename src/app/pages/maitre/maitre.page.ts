import { Component, OnInit, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { AgregarClienteComponent } from 'src/app/components/forms/agregar-cliente/agregar-cliente.component';

@Component({
  selector: 'app-maitre',
  templateUrl: './maitre.page.html',
  styleUrls: ['./maitre.page.scss'],
  imports: [CommonModule, IonicModule, RouterLink, AgregarClienteComponent],
})
export class MaitrePage {
  authService = inject(AuthService);
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
  }

  abrirFormCliente() {
    this.comunicacionService.setFormClienteAbierto(true);
  }

  cerrarFormCliente() {
    this.comunicacionService.setFormClienteAbierto(false);
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
  }
}
