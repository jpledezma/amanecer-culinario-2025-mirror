import { Component, inject, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { ScanService } from 'src/app/services/scan';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-escanear-codigo',
  templateUrl: './escanear-codigo.component.html',
  styleUrls: ['./escanear-codigo.component.scss'],
  imports: [IonicModule, CommonModule],
})
export class EscanearCodigoComponent implements OnInit {
  mesaEstadoPedio: boolean | null = null;
  db = inject(DbService);
  authService = inject(AuthService);
  scanService = inject(ScanService);
  tieneMesa: boolean | undefined;

  constructor() {}

  ngOnInit() {}

  async escanearQR() {
    this.scanService.ComprobarPedido().then((estadoPedidos) => {
      this.mesaEstadoPedio = estadoPedidos;
    });
    this.authService.userId;
  }
}
