import { Component, inject, OnInit } from '@angular/core';
import { ScanService } from 'src/app/services/scan';
import { AuthService } from '../../../services/auth';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-asignar-mesas',
  templateUrl: './asignar-mesas.component.html',
  styleUrls: ['./asignar-mesas.component.scss'],
  imports: [IonicModule],
})
export class AsignarMesasPage implements OnInit {
  mesaNumero: number | null = null;
  db = inject(DbService);
  authService = inject(AuthService);
  scanService = inject(ScanService);
  constructor() {}

  ngOnInit() {}

  async escanearQR() {
    this.scanService.escanearMesa().then((numero) => {
      this.mesaNumero = numero;
    });
    this.mesaNumero = 4;
    this.authService.userId;
    this.db.asignarMesa(this.authService.userId!, this.mesaNumero);
  }
}
