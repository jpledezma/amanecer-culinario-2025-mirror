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
import { HttpClient } from '@angular/common/http';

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
  pedidosDelivery: any[] = [];

  private lugarLocal: L.LatLngExpression = [
    -34.66251759431584, -58.36466224011462,
  ];
  private apiKey =
    'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjdlMDU3MzM5MWEzNjQ3MmViNDAxZjJkMjc2MjI1MGZiIiwiaCI6Im11cm11cjY0In0=';

  dbService = inject(DbService);
  private ui = inject(UiService);
  private http = inject(HttpClient);

  mostrarInputTiempo: boolean = false;

  constructor() {}

  async ngOnInit() {
    await this.cargarPedidosDelivery();
  }

  async cargarPedidosDelivery() {
    const { data, error } = await this.dbService.traerPedidosPendientesDuenio();

    if (error) {
      console.error('Error al cargar pedidos:', error);
      return;
    }

    if (data && data.length > 0) {
      this.pedidosDelivery = await Promise.all(
        data.map(async (pedido) => {
          let productos: any[] = [];
          if (pedido.productos) {
            if (Array.isArray(pedido.productos)) {
              productos = pedido.productos;
            } else {
              productos = Object.values(pedido.productos).flat();
            }
          }

          // Calcular tiempo y distancia entre el local y el destino
          let tiempoEstimado = 0;
          let distanciaKm = 0;

          if (
            pedido.direccion &&
            Array.isArray(pedido.direccion) &&
            pedido.direccion.length >= 3
          ) {
            const [, lat, lng] = pedido.direccion;
            const resultado = await this.calcularDistanciaYTiempo(
              this.lugarLocal as [number, number],
              [lat, lng]
            );

            tiempoEstimado = resultado.duracionMin;
            distanciaKm = resultado.distanciaKm;
          }

          return {
            ...pedido,
            productos,
            subtotal: pedido.subtotal ?? 0,
            direccion: pedido.direccion ?? {},
            tiempoEstimado,
            distanciaKm,
          };
        })
      );

      console.log('Pedidos de delivery cargados:', this.pedidosDelivery);
    } else {
      this.pedidosDelivery = [];
    }
  }

  async calcularDistanciaYTiempo(
    origen: [number, number],
    destino: [number, number]
  ): Promise<{ distanciaKm: number; duracionMin: number }> {
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${this.apiKey}&start=${origen[1]},${origen[0]}&end=${destino[1]},${destino[0]}`;

    try {
      const res: any = await this.http.get(url).toPromise();
      const segment = res.features[0].properties.segments[0];
      const distanciaKm = +(segment.distance / 1000).toFixed(2);
      const duracionMin = +(segment.duration / 60).toFixed(1) + 40; // Agregar 4 minutos adicionales tomando el valor de loque mas tarda en la cocina y el bar
      return { distanciaKm, duracionMin };
    } catch (error) {
      console.error('Error al calcular ruta:', error);
      return { distanciaKm: 0, duracionMin: 0 };
    }
  }

  aceptarPedido(pedido: any) {
    try {
      console.log('Pedido aceptado:', pedido.tiempoEstimado);
      this.dbService.AprobacionPedidoDelivery(
        pedido.id,
        true,
        pedido.tiempoEstimado
      );
      this.ui.mostrarToast('Pedido aceptado con éxito', 'exito');
    } catch (error) {
      this.ui.mostrarToast('Error al aceptar el pedido', 'error');
      console.error('Error al aceptar el pedido:', error);
    }
  }

  rechazarPedido(pedido: any) {
    try {
      this.dbService.AprobacionPedidoDelivery(pedido.id, false, 0);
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
