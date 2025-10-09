import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { DbService } from 'src/app/services/db';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class InicioClientePage {
  router = inject(Router);
  db = inject(DbService);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {}

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  agregar_lista_espera() {
    this.db.agregarListaEspera();
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }
}
