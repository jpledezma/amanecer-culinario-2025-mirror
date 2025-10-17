import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { UiService } from 'src/app/services/ui';

@Component({
  selector: 'app-pedido',
  templateUrl: './pedido.page.html',
  styleUrls: ['./pedido.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class PedidoPage implements OnInit {
  db = inject(DbService);
  auth = inject(AuthService);
  router = inject(Router);
  ui = inject(UiService);

  pedido: any = null;
  subtotal = 0;
  descuento = 0;
  total = 0;

  async ngOnInit() {
    await this.cargarPedido();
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
      if (error || !pedidos) return;

      const pedidoActual = pedidos.find(
        (p: any) => p.pago === false || p.pago === 'false'
      );
      if (!pedidoActual) return;

      this.pedido = pedidoActual;

      const productos = this.productosFlatten();

      const [platos, bebidas] = await Promise.all([
        this.db.obtenerPlatos() || [],
        this.db.obtenerBebidas() || [],
      ]);

      this.subtotal = productos.reduce((acc, item) => {
        let precio = 0;
        if (item.seccion === 'cocina') {
          const plato = platos.find((p) => p.nombre === item.nombre);
          precio = plato ? plato.precio : 0;
        } else if (item.seccion === 'bar') {
          const bebida = bebidas.find((b) => b.nombre === item.nombre);
          precio = bebida ? bebida.precio : 0;
        }
        return acc + precio * item.cantidad;
      }, 0);

      this.descuento = Number(pedidoActual.descuento) || 0;
      if ([10, 15, 20].includes(this.descuento)) {
        this.total = this.subtotal * (1 - this.descuento / 100);
      } else {
        this.total = this.subtotal - this.descuento;
      }
    } catch (err) {
      console.error('Error al cargar pedido:', err);
    }
  }

  productosFlatten() {
    if (!this.pedido?.productos) return [];
    const resultado: any[] = [];
    for (const seccion of Object.keys(this.pedido.productos)) {
      const items = this.pedido.productos[seccion];
      items.forEach((item: any) => resultado.push({ ...item, seccion }));
    }
    return resultado;
  }

  async accionBoton() {
    if (!this.pedido) return;

    if (
      this.textoBoton === 'Pedido pendiente de aprobación' ||
      this.textoBoton === 'En proceso de elaboración'
    )
      return;

    try {
      // 🔸 Confirmación antes de proceder
      const confirmar = await this.ui.mostrarActionSheetAceptarCancelar(
        this.textoBoton === 'Confirmar entrega'
          ? '¿Desea confirmar la entrega del pedido?'
          : '¿Desea proceder con el pago?',
        'accion-sheet'
      );

      if (!confirmar) return; // Si el usuario cancela, no hacer nada

      if (this.textoBoton === 'Confirmar entrega') {
        await this.db.actualizarEntrega(this.pedido.id, true);
        this.ui.mostrarToast('Entrega confirmada', 'exito');
        this.router.navigateByUrl('/cliente/inicio');
        await this.cargarPedido();
      } else if (this.textoBoton === 'Pagar') {
        await this.db.actualizarPedidoPago(this.pedido.id, true);
        this.ui.mostrarToast('Cuenta pagada con éxito', 'exito');
        this.router.navigateByUrl('/cliente/inicio');
      }
    } catch (err) {
      console.error('Error en acción del botón:', err);
      this.ui.mostrarToast('Error al procesar la acción', 'error');
    }
  }

  get textoBoton() {
    if (!this.pedido) return '';

    if (
      this.pedido.aprobacion_mozo === null ||
      this.pedido.aprobacion_mozo === false
    )
      return 'Pedido pendiente de aprobación';

    if (
      this.pedido.aprobacion_mozo === true &&
      (this.pedido.cocina_listo === false || this.pedido.bar_listo === false)
    )
      return 'En proceso de elaboración';

    if (
      this.pedido.aprobacion_mozo === true &&
      this.pedido.cocina_listo === true &&
      this.pedido.bar_listo === true &&
      !this.pedido.entregado
    )
      return 'Confirmar entrega';

    if (this.pedido.entregado === true) return 'Pagar';

    return '';
  }

  get colorBoton() {
    switch (this.textoBoton) {
      case 'Pagar':
        return 'primary';
      case 'Confirmar entrega':
        return 'success';
      case 'En proceso de elaboración':
        return 'medium';
      case 'Pedido pendiente de aprobación':
        return 'warning';
      default:
        return 'light';
    }
  }

  /** 🔹 Devuelve el emoji adecuado según el estado general del pedido */
  getEmoji(item: any) {
    if (
      this.pedido.aprobacion_mozo === null ||
      this.pedido.aprobacion_mozo === false
    ) {
      return '🕐'; // Esperando aprobación
    }

    if (item.seccion === 'cocina') {
      return this.pedido.cocina_listo ? '✅' : '⏳';
    }
    if (item.seccion === 'bar') {
      return this.pedido.bar_listo ? '✅' : '⏳';
    }

    return '⏳';
  }
}
