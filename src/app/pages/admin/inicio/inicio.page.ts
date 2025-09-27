import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-inicio-admin',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class InicioAdminPage {
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormEmpleado() {
    this.comunicacionService.setFormEmpleadoAbierto(true);
  }

  abrirFormMesa() {
    this.comunicacionService.setFormMesa(true);
  }
}
