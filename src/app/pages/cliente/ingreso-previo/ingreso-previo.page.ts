import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio',
  templateUrl: './ingreso-previo.page.html',
  styleUrls: ['./ingreso-previo.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class IngresoPrevioPage {
  router = inject(Router);
  constructor() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
