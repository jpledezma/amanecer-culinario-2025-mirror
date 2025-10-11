import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { Plato } from 'src/app/interfaces/plato';
import { Bebida } from 'src/app/interfaces/bebida';
import { AuthService } from 'src/app/services/auth';
import { UiService } from 'src/app/services/ui';
import { ProductosPedido } from 'src/app/interfaces/productos-pedido';
import { addIcons } from 'ionicons';
import { arrowForwardOutline, arrowBackOutline } from 'ionicons/icons';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    FormsModule,
    IonIcon,
  ],
})
export class MenuPage implements OnInit, OnDestroy {
  private db = inject(DbService);
  private auth = inject(AuthService);
  private ui = inject(UiService);

  platos: Plato[] = [];
  bebidas: Bebida[] = [];

  paginaActual = 1;
  indexFotoActual = 0;
  cantidadSeleccionada = 1;

  mostrarPlatos = true;
  pedidosRechazo: any[] = [];
  pedido: {
    id: number;
    nombre: string;
    precio: number;
    cantidad: number;
    tipo: 'plato' | 'bebida';
  }[] = [];

  mostrarPedido = true;

  private intervaloFotos?: any;

  constructor() {
    addIcons({ arrowBackOutline, arrowForwardOutline });
  }

  async ngOnInit() {
    const userId = this.auth.userId;
    if (!userId) return;

    this.resetearEstado();

    this.platos = await this.db.obtenerPlatos();
    this.bebidas = await this.db.obtenerBebidas();

    this.iniciarCarruselFotos();

    const { data, error } = await this.db.traerPedidosUsuario(userId);
    console.log(data);
    if (error) {
      console.error('Error al traer pedidos:', error);
      return;
    }
    this.pedidosRechazo = data || [];
    if (!data) {
      console.log('No hay pedidos.');
      return;
    }

    // Guardás el pedido en tu variable local
    this.pedidosRechazo = data || [];

    const pedidoRechazado = this.pedidosRechazo.find(
      (p) => p.aprobacion_mozo === false
    );
    if (pedidoRechazado != null) {
      const productos = pedidoRechazado.productos;
      this.pedido = [
        ...(productos.bar || []).map((item: any) => {
          const bebida = this.bebidas.find((b) => b.id === item.id);
          return {
            id: item.id,
            nombre: item.nombre,
            precio: bebida ? bebida.precio : 0,
            cantidad: item.cantidad,
            tipo: 'bebida' as const,
          };
        }),
        ...(productos.cocina || []).map((item: any) => {
          const plato = this.platos.find((p) => p.id === item.id);
          return {
            id: item.id,
            nombre: item.nombre,
            precio: plato ? plato.precio : 0,
            cantidad: item.cantidad,
            tipo: 'plato' as const,
          };
        }),
      ];

      console.log('Pedido combinado con precios:', this.pedido);
    }
    console.log(pedidoRechazado);

    if (!this.auth.userDB) {
      this.resetearEstado();
    }
  }

  ngOnDestroy() {
    this.limpiarIntervaloFotos();
  }

  private iniciarCarruselFotos() {
    this.limpiarIntervaloFotos();
    this.intervaloFotos = setInterval(() => {
      this.siguienteFoto();
    }, 3000);
  }

  private limpiarIntervaloFotos() {
    if (this.intervaloFotos) {
      clearInterval(this.intervaloFotos);
      this.intervaloFotos = undefined;
    }
  }

  private resetearEstado() {
    this.mostrarPlatos = true;
    this.paginaActual = 1;
    this.indexFotoActual = 0;
    this.cantidadSeleccionada = 1;
  }

  get totalPaginas() {
    return this.mostrarPlatos ? this.platos.length : this.bebidas.length;
  }

  get platoActual(): Plato | null {
    return this.platos.length > 0 ? this.platos[this.paginaActual - 1] : null;
  }

  get bebidaActual(): Bebida | null {
    return this.bebidas.length > 0 ? this.bebidas[this.paginaActual - 1] : null;
  }

  get fotosPlatoActual(): string[] {
    if (!this.platoActual) return [];
    try {
      return JSON.parse(this.platoActual.url_fotos);
    } catch {
      return [];
    }
  }

  get fotosBebidaActual(): string[] {
    if (!this.bebidaActual) return [];
    try {
      return JSON.parse(this.bebidaActual.url_fotos);
    } catch {
      return [];
    }
  }

  paginaSiguiente() {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
    } else if (this.mostrarPlatos && this.bebidas.length > 0) {
      this.mostrarPlatos = false;
      this.paginaActual = 1;
    }
    this.indexFotoActual = 0;
    this.cantidadSeleccionada = 1;
  }

  paginaAnterior() {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    } else if (!this.mostrarPlatos && this.platos.length > 0) {
      this.mostrarPlatos = true;
      this.paginaActual = this.platos.length;
    }
    this.indexFotoActual = 0;
    this.cantidadSeleccionada = 1;
  }

  siguienteFoto() {
    const fotos = this.mostrarPlatos
      ? this.fotosPlatoActual
      : this.fotosBebidaActual;
    if (fotos.length > 0) {
      this.indexFotoActual = (this.indexFotoActual + 1) % fotos.length;
    }
  }

  anteriorFoto() {
    const fotos = this.mostrarPlatos
      ? this.fotosPlatoActual
      : this.fotosBebidaActual;
    if (fotos.length > 0) {
      this.indexFotoActual =
        (this.indexFotoActual - 1 + fotos.length) % fotos.length;
    }
  }

  aumentarCantidad() {
    this.cantidadSeleccionada++;
  }

  disminuirCantidad() {
    if (this.cantidadSeleccionada > 1) {
      this.cantidadSeleccionada--;
    }
  }

  agregarAlPedido() {
    const item = this.mostrarPlatos ? this.platoActual : this.bebidaActual;
    if (!item) return;

    const tipo: 'plato' | 'bebida' = this.mostrarPlatos ? 'plato' : 'bebida';

    const index = this.pedido.findIndex(
      (p) => p.id === item.id && p.tipo === tipo
    );
    if (index >= 0) {
      this.pedido[index].cantidad += this.cantidadSeleccionada;
    } else {
      this.pedido.push({
        id: item.id!,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: this.cantidadSeleccionada,
        tipo,
      });
    }

    this.cantidadSeleccionada = 1;
    this.mostrarPedido = true;
  }

  cerrarPedido() {
    this.mostrarPedido = false;
  }

  async confirmarPedido() {
    if (this.pedido.length === 0) return;

    const userId = this.auth.userId;
    if (!userId) {
      this.ui.mostrarToast('Usuario no logueado', 'error');
      return;
    }

    const error = await this.db.agregarPedido(
      userId,
      this.productos,
      this.totalPedido
    );

    if (error) {
      this.ui.mostrarToast('Error al agregar el pedido', 'error');
    } else {
      this.ui.mostrarToast(
        'Su pedido fue agregado correctamente. Se encuentra en lista de espera',
        'exito'
      );
      this.pedido = [];
      this.mostrarPedido = false;
    }
  }

  cancelarPedido() {
    this.pedido = [];
    this.mostrarPedido = false;
  }

  get totalPedido() {
    return this.pedido.reduce(
      (acc, item) => acc + item.precio * item.cantidad,
      0
    );
  }

  get productos(): ProductosPedido {
    const productos: ProductosPedido = {
      bar: [],
      cocina: [],
    };

    for (const producto of this.pedido) {
      if (producto.tipo === 'bebida') {
        productos.bar.push({
          id: producto.id,
          nombre: producto.nombre,
          cantidad: producto.cantidad,
        });
      } else if (producto.tipo === 'plato') {
        productos.cocina.push({
          id: producto.id,
          nombre: producto.nombre,
          cantidad: producto.cantidad,
        });
      }
    }

    return productos;
  }
}
