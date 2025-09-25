import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class InicioClientePage {
  router = inject(Router);
  constructor() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
