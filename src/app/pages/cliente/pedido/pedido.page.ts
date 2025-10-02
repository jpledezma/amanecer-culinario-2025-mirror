import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

    IonButton,
    CommonModule,
    FormsModule,
  ],
})
export class PedidoPage implements OnInit {
  private db = inject(DbService);
  private auth = inject(AuthService);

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

    this.pedidos = data || [];
    this.mostrarDetallePedido = this.pedidos.map(() => false);
  }

  toggleDetalle(index: number) {
    this.mostrarDetallePedido[index] = !this.mostrarDetallePedido[index];
  }

  calcularTotal(pedido: any) {
    return pedido.pedido.reduce((acc: number, item: string) => {
      // cada item viene como "2 x Pizza (plato) x 500", extraemos el precio
      const match = item.match(/x (\d+)(?:$|\))/);
      const matchPrecio = item.match(/x (\d+)$/);
      if (matchPrecio) {
        return acc + parseInt(matchPrecio[1], 10);
      }
      return acc;
    }, 0);
  }
}
