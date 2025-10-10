import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, NgForOf, NgIf } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-cuenta',
  templateUrl: './cuenta.page.html',
  styleUrls: ['./cuenta.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, NgIf, NgForOf],
})
export class CuentaPage implements OnInit {
  db = inject(DbService);
  auth = inject(AuthService);
  router = inject(Router);
  ui = inject(UiService);

  pedido: any = null;
  subtotal: number = 0;
  descuento: number = 0;
  total: number = 0;

  ngOnInit() {
    this.cargarPedido();
  }

  async cargarPedido() {
    try {
      const {
        data: { user },
      } = await this.auth.supabase.auth.getUser();
      if (!user) return;

      const { data: pedidos, error } = await this.db.traerPedidosUsuario(
        user.id
      );
      if (error) return;

      // Tomar el pedido entregado y no pagado más reciente
      const entregadoNoPagado = pedidos?.find(
        (p: any) =>
          (p.entregado === true || p.entregado === 'true') &&
          (p.pago === false || p.pago === 'false')
      );

      if (entregadoNoPagado) {
        this.pedido = entregadoNoPagado;

        // Tomar subtotal y descuento de columnas
        this.subtotal = Number(entregadoNoPagado.subtotal) || 0;
        this.descuento = Number(entregadoNoPagado.descuento) || 0;

        // Calcular total
        if ([10, 15, 20].includes(this.descuento)) {
          this.total = this.subtotal * (1 - this.descuento / 100);
        } else {
          this.total = this.subtotal - this.descuento;
        }
      }
    } catch (err) {
      console.error('Error al cargar pedido:', err);
    }
  }

  async pagar() {
    if (!this.pedido) return;

    try {
      await this.db.actualizarPedidoPago(this.pedido.id, true);
      this.ui.mostrarToast('Cuenta pagada con éxito', 'exito');
      this.router.navigateByUrl('/cliente/inicio');
    } catch (err) {
      console.error('Error al pagar:', err);
      this.ui.mostrarToast('Error al pagar la cuenta', 'error');
    }
  }

  // Retorna un array de objetos de todas las secciones para iterar en HTML
  productosFlatten() {
    if (!this.pedido || !this.pedido.productos) return [];
    const resultado: any[] = [];
    for (const seccion of Object.keys(this.pedido.productos)) {
      const items = this.pedido.productos[seccion];
      items.forEach((item: any) => {
        resultado.push({ ...item, seccion });
      });
    }
    return resultado;
  }
}
