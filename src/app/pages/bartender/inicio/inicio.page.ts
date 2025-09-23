import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-inicio-bartender',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class InicioBartenderPage {
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormBebida() {
    this.comunicacionService.setFormBebidaAbierto(true);
  }
}
