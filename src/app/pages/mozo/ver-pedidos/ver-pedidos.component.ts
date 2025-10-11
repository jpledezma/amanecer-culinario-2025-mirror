import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-ver-pedidos',
  templateUrl: './ver-pedidos.component.html',
  styleUrls: ['./ver-pedidos.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
  ],
})
export class VerPedidosComponent implements OnInit {
  noty = inject(UiService);
  dbService = inject(DbService);
  pedidos: any[] = [];

  router = inject(Router);

  constructor() {}

  async ngOnInit() {
    this.pedidos = await this.dbService.verPedidosMozo();
    console.log(this.pedidos);
  }
  async rechazarPedido(pedido: any) {
    const actualizado = await this.dbService.actualizarAprobacionMozo(
      pedido.id,
      false
    );
    this.noty.mostrarToast('Se rechazo el pedido', 'info', 2000);
  }
  async aceptarPedido(pedido: any) {
    const actualizado = await this.dbService.actualizarAprobacionMozo(
      pedido.id,
      true
    );
    this.noty.mostrarToast('Se acepto el pedido', 'exito', 2000);
  }
  cerrar() {
    this.router.navigate(['/mozo/inicio']);
  }
  async EntregarPedido(pedido: any) {
    const actualizado = await this.dbService.actualizarEntregaMozo(
      pedido.id,
      true
    );
    this.noty.mostrarToast('Se entrego el pedido', 'exito', 2000);
  }
}
