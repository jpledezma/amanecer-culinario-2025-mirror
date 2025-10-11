import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UiService } from 'src/app/services/ui';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';

@Component({
  selector: 'app-pedido',
  templateUrl: './pedido.page.html',
  styleUrls: ['./pedido.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonButton,
  ],
})
export class PedidoPage implements OnInit {
  noty = inject(UiService);
  private db = inject(DbService);
  private auth = inject(AuthService);
  router = inject(Router);

  pedidos: any[] = [];
  mostrarDetallePedido: boolean[] = [];

  constructor() {}

  async ngOnInit() {
    const userId = this.auth.userId;
    if (!userId) return;

    const { data, error } = await this.db.traerPedidosUsuario(userId);
    if (error) {
      console.error('Error al traer pedidos:', error);
      return;
    }

    if (data) {
      this.pedidos = data.map((p) => ({
        ...p,
        productosUnidos: [
          ...(p.productos.bar || []),
          ...(p.productos.cocina || []),
        ],
      }));
    }
    console.log(this.pedidos);
    this.mostrarDetallePedido = this.pedidos.map(() => false);
  }

  toggleDetalle(index: number) {
    this.mostrarDetallePedido[index] = !this.mostrarDetallePedido[index];
  }

  calcularTotal(pedido: any) {
    const productos = pedido.productosUnidos || [];
    return pedido.subtotal;
    return productos.reduce((total: number, item: any) => {
      const precio = item.precio ?? 0;
      const cantidad = item.cantidad ?? 0;
      return total + precio * cantidad;
    }, 0);
  }

  async ConfirmarEntrega(pedido: any) {
    const actualizado = await this.db.clienteConfirmaEntrega(pedido.id, true);
    this.noty.mostrarToast(
      'Se confirmo la recepcion del pedido',
      'exito',
      2000
    );
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
}
