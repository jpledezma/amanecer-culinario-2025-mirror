import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class InicioMaitrePage implements OnInit {
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {}

  ngOnInit() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormCliente() {
    this.comunicacionService.setFormClienteAbierto(true);
  }

  abrirFormVerMesa() {
    this.comunicacionService.setFormVerMesaAbierto(true);
  }
}
