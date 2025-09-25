import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio-cocinero',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class InicioCocineroPage {
  comunicacionService = inject(ComunicacionComponentesService);
  router = inject(Router);

  constructor() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormPlato() {
    this.comunicacionService.setFormPlatoAbierto(true);
  }
}
