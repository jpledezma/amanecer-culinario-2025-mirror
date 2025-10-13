import { Component, OnInit, inject } from '@angular/core';
import { DbService } from 'src/app/services/db';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-lista-espera',
  templateUrl: './lista-espera.page.html',
  styleUrls: ['./lista-espera.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class ListaEsperaComponent implements OnInit {
  private db = inject(DbService);

  listaEspera: { usuario_id: string; created_at: string }[] = [];

  constructor() {}

  async ngOnInit() {
    await this.cargarListaEspera();
  }

  async cargarListaEspera() {
    const { data, error } = await this.db.traerListaEspera();
    if (error) {
      console.error('Error al traer la lista de espera:', error);
    } else if (data) {
      this.listaEspera = data;
    }
  }
}
