import { Component, inject, OnInit } from '@angular/core';
import { IonHeader } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { CommonModule } from '@angular/common';
import { DbService } from 'src/app/services/db';
import { QRCodeComponent } from 'angularx-qrcode';

@Component({
  selector: 'app-ver-mesas',
  templateUrl: './ver-mesas.component.html',
  styleUrls: ['./ver-mesas.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, QRCodeComponent],
})
export class VerMesasComponent implements OnInit {
  getMesaData(mesa: any): string {
    return JSON.stringify({
      id: mesa.id,
      numero: mesa.numero,
      cantComensales: mesa.cantComensales,
      tipo: mesa.tipo,
      url_fotos: JSON.parse(mesa.url_fotos)[0],
    });
  }
  verCodigoQr(_t12: any) {
    throw new Error('Method not implemented.');
  }
  asignarMesa(_t12: any) {
    throw new Error('Method not implemented.');
  }
  comunicacionService = inject(ComunicacionComponentesService);
  dbService = inject(DbService);
  mesas: any[] = [];
  constructor() {}

  async ngOnInit() {
    console.log('Hola soy una mesa');
    this.mesas = await this.dbService.getMesas();
    console.log(this.mesas);
    /*
    this.mesas = [
      { numero: 1, tipo: 'VIP', cantComensales: 4 },
      { numero: 2, tipo: 'Normal', cantComensales: 2 },
      { numero: 3, tipo: 'Terraza', cantComensales: 6 },
      { numero: 4, tipo: 'Interior', cantComensales: 8 },
    ];*/
  }
}
