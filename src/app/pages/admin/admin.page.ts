import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { ViewEncapsulation } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AgregarEmpleadoComponent } from 'src/app/components/forms/agregar-empleado/agregar-empleado.component';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    IonicModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    AgregarEmpleadoComponent,
  ],
})
export class AdminPage {
  auth = inject(AuthService);
  router = inject(Router);
  mostrarFormEmpleado = false;

  constructor() {
    addIcons({ closeOutline });
  }

  abrirFormEmpleado() {
    this.mostrarFormEmpleado = true;
  }

  cerrarFormEmpleado() {
    this.mostrarFormEmpleado = false;
  }

  cerrarSesion() {
    this.auth.cerrarSesion();
  }
}
