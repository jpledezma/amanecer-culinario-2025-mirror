import { Component, inject, OnInit } from '@angular/core';
import { IonHeader } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { CommonModule } from '@angular/common';
import { DbService } from 'src/app/services/db';
import { Mesa } from 'src/app/interfaces/mesa';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-ver-mesas',
  templateUrl: './ver-mesas.component.html',
  styleUrls: ['./ver-mesas.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
})
export class VerMesasComponent implements OnInit {
  comunicacionService = inject(ComunicacionComponentesService);
  dbService = inject(DbService);
  uiService = inject(UiService);
  mesas: Mesa[] = [];

  constructor() {}

  async ngOnInit() {
    const { data, error } = await this.dbService.traerMesas();
    if (error) {
      this.uiService.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }
    this.mesas = data;
  }
}
