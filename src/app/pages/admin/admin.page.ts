import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';
import { ViewEncapsulation } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AgregarEmpleadoComponent } from 'src/app/components/forms/agregar-empleado/agregar-empleado.component';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { AgregarMesaComponent } from 'src/app/components/forms/agregar-mesa/agregar-mesa.component';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    IonicModule,
    AgregarEmpleadoComponent,
    AgregarMesaComponent,
  ],
})
export class AdminPage {
  auth = inject(AuthService);
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormEmpleado() {
    this.comunicacionService.setFormEmpleadoAbierto(true);
  }

  cerrarFormEmpleado() {
    this.comunicacionService.setFormEmpleadoAbierto(false);
  }

  cerrarSesion() {
    this.auth.cerrarSesion();
  }
  abrirFormMesa() {
    this.comunicacionService.setFormMesa(true);
  }
  cerrarForMesa() {
    this.comunicacionService.setFormMesa(false);
  }
}
