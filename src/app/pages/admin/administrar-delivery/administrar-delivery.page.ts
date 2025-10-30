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
import { UiService } from 'src/app/services/ui';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-administrar-delivery',
  templateUrl: './administrar-delivery.page.html',
  styleUrls: ['./administrar-delivery.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicModule, // Esto incluye todos los IonCard, IonList, IonItem, etc.
  ],
})
export class AdministrarDeliveryPage implements OnInit {
  pedido: any;
  productos: any[] = [];
  subtotal: number = 0;
  direccion: any = null;

  dbService = inject(DbService);
  private ui = inject(UiService);
  mostrarInputTiempo: boolean = false;
  tiempoMinutos: any;

  constructor() {}

  async ngOnInit() {
    await this.cargarPedido();
    console.log('Hol' + this.pedido.id);
  }

  async cargarPedido() {
    const { data, error } = await this.dbService.traerPedidosDelivery();

    if (error) {
      console.error('Error al cargar pedido:', error);
      return;
    }

    if (data && data.length > 0) {
      // Tomamos el más reciente (primero en el array)
      const pedido = data[0];
      this.pedido = pedido;
      this.subtotal = pedido.subtotal ?? 0;
      this.direccion = pedido.direccion ?? {};

      // ✅ Corregido: combinar productos de todas las categorías (bar, cocina, etc.)
      if (pedido.productos) {
        if (Array.isArray(pedido.productos)) {
          this.productos = pedido.productos;
        } else {
          this.productos = Object.values(pedido.productos).flat();
        }
      } else {
        this.productos = [];
      }
    }
  }

  aceptarPedido() {
    try {
      //this.mostrarInputTiempo = true;
      console.log('Hol' + this.pedido.id);
      this.dbService.AprobacionPedidoDelivery(
        this.pedido.id,
        true,
        this.tiempoMinutos
      );
      this.ui.mostrarToast('Pedido aceptado con éxito', 'exito');
    } catch (error) {
      this.ui.mostrarToast('Error al aceptar el pedido', 'error');
      console.error('Error al aceptar el pedido:', error);
    }
  }
  rechazarPedido() {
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
