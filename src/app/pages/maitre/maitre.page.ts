import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { AgregarClienteComponent } from 'src/app/components/forms/agregar-cliente/agregar-cliente.component';
import { VerMesasComponent } from 'src/app/components/forms/ver-mesas/ver-mesas.component';

@Component({
  selector: 'app-maitre',
  templateUrl: './maitre.page.html',
  styleUrls: ['./maitre.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    AgregarClienteComponent,
    VerMesasComponent,
  ],
})
export class MaitrePage {
  authService = inject(AuthService);
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormCliente() {
    this.comunicacionService.setFormClienteAbierto(true);
  }

  cerrarFormCliente() {
    this.comunicacionService.setFormClienteAbierto(false);
  }

  abrirFormVerMesa() {
    this.comunicacionService.setFormVerMesaAbierto(true);
  }

  cerrarFormVerMesa() {
    this.comunicacionService.setFormVerMesaAbierto(false);
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
  }
}
