import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { Router } from '@angular/router';
import { UiService } from 'src/app/services/ui';
import { IonicModule } from '@ionic/angular';
@Component({
  selector: 'app-pedido',
  templateUrl: './pedido.component.html',
  styleUrls: ['./pedido.component.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
})
export class PedidoComponent implements OnInit {
  pedido: any;
  productos: any[] = [];
  subtotal: number = 0;
  direccion: any = null;
  pedidosDelivery: any[] = [];

  dbService = inject(DbService);
  router = inject(Router);
  private ui = inject(UiService);
  mostrarInputTiempo: boolean = false;
  tiempoMinutos: any;
  constructor() {}

  async ngOnInit() {
    await this.cargarPedidosDelivery();
    console.log('Hol' + this.pedido.id);
  }

  async cargarPedidosDelivery() {
    const { data, error } =
      await this.dbService.traerPedidosPendientesDelivery();

    if (error) {
      console.error('Error al cargar pedidos:', error);
      return;
    }

    if (data && data.length > 0) {
      // Procesamos cada pedido para asegurar productos y subtotal
      this.pedidosDelivery = data.map((pedido) => {
        let productos: any[] = [];
        if (pedido.productos) {
          if (Array.isArray(pedido.productos)) {
            productos = pedido.productos;
          } else {
            productos = Object.values(pedido.productos).flat();
          }
        }

        return {
          ...pedido,
          productos,
          subtotal: pedido.subtotal ?? 0,
          direccion: pedido.direccion ?? {},
        };
      });
    } else {
      this.pedidosDelivery = [];
    }
  }

  aceptarPedido(pedidoss: any, ruta: string) {
    this.dbService.AprobacionPedidoDeliveryListo(pedidoss.id, true);
    this.router.navigateByUrl(ruta);
  }
  rechazarPedido(pedido: any) {
    try {
      console.log('Hol' + this.pedido.id);
      this.dbService.AprobacionPedidoDelivery(this.pedido.id, false, 0);
      this.ui.mostrarToast('Pedido rechazado con éxito', 'exito');
    } catch (error) {
      this.ui.mostrarToast('Error a la hora de rechazar el pedido', 'error');
      console.error('Error al aceptar el pedido:', error);
    }
  }
  confirmarTiempo() {
    throw new Error('Method not implemented.');
  }
}
