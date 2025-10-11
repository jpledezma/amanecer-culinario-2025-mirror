import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio-mozo',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
  ],
})
export class InicioMozoPage {
  comunicacionService = inject(ComunicacionComponentesService);
  router = inject(Router);

  constructor() {}

  abrirFormPedidos() {
    this.comunicacionService.setForMozoPedidos(true);
  }

  abrirFormPagos() {
    this.comunicacionService.setForMozoPagoAbierto(true);
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
  irAPedidos() {
    this.router.navigate(['/mozo/pedidos']);
  }
  irAPagos() {
    this.router.navigate(['/mozo/pagos']);
  }
}
