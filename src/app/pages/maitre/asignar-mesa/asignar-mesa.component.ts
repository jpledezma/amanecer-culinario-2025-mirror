import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { QRCodeComponent } from 'angularx-qrcode';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-asignar-mesa',
  templateUrl: './asignar-mesa.component.html',
  styleUrls: ['./asignar-mesa.component.scss'],
  imports: [IonicModule, CommonModule, QRCodeComponent],
})
export class AsignarMesaComponent implements OnInit {
  mesas: any[] = [];
  dbService = inject(DbService);
  asignarMesa(_t12: any) {
    throw new Error('Method not implemented.');
  }
  pedidos: any;
  dd() {
    throw new Error('Method not implemented.');
  }

  constructor() {}

  async ngOnInit() {
    console.log('Hola soy una mesa');
    this.mesas = await this.dbService.getMesasDisponibles();
    console.log(this.mesas);
  }

  getMesaData(mesa: any): string {
    return JSON.stringify({
      id: mesa.id,
      numero: mesa.numero,
      cantComensales: mesa.cantComensales,
      tipo: mesa.tipo,
      url_fotos: JSON.parse(mesa.url_fotos)[0],
    });
  }
}
