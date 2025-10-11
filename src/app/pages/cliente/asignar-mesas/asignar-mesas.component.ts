import { Component, inject, OnInit } from '@angular/core';
import { ScanService } from 'src/app/services/scan';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-asignar-mesas',
  templateUrl: './asignar-mesas.component.html',
  styleUrls: ['./asignar-mesas.component.scss'],
  imports: [IonicModule, CommonModule],
})
export class AsignarMesasPage implements OnInit {
  mesaNumero: number | null = null;
  db = inject(DbService);
  authService = inject(AuthService);
  scanService = inject(ScanService);
  tieneMesa: boolean | undefined;
  constructor() {}

  async ngOnInit() {
    const session = await this.authService.checkSession();
    console.log(this.authService.userId);

    console.log(this.authService.userId!);
    const result = await this.db.verificarMesaAsignadaPorId(
      this.authService.userId!
    );
    console.log(result);
    console.log(result.tieneMesa);
    this.tieneMesa = result.tieneMesa; // true o false según DB
    console.log('Tengoo' + this.tieneMesa);
  }

  async escanearQR() {
    this.scanService.escanearMesa().then((numero) => {
      this.mesaNumero = numero;
    });
    this.mesaNumero = 4;
    this.authService.userId;
    this.db.asignarMesa(this.authService.userId!, this.mesaNumero);
  }
}
