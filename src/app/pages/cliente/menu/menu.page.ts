import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonSegmentContent,
  IonSegmentView,
  IonModal,
  IonLabel,
  IonFooter,
  IonList,
  IonListHeader,
  IonItem,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { Plato } from 'src/app/interfaces/plato';
import { Bebida } from 'src/app/interfaces/bebida';
import { AuthService } from 'src/app/services/auth';
import { UiService } from 'src/app/services/ui';
import { addIcons } from 'ionicons';
import { add, remove, trash } from 'ionicons/icons';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { Router } from '@angular/router';
import { Pedido } from 'src/app/interfaces/pedido';
import { ClienteStateService } from 'src/app/services/cliente-state';

interface Producto {
  id: number;
  cantidad: number;
  nombre: string;
}

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
  standalone: true,
  imports: [
    IonItem,
    IonListHeader,
    IonList,
    CommonModule,
    FormsModule,
    IonButton,
    IonLabel,
    IonModal,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonSegmentContent,
    IonSegmentView,
    IonFooter,
    SpinnerComponent,
  ],
})
export class MenuPage implements OnInit {
  private db = inject(DbService);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private pushNotifications = inject(PushNotificationsService);
  private router = inject(Router);
  private clientState = inject(ClienteStateService);

  mostrarSpinner = false;
  pedidoMostrado = false;

  platos: Plato[] = [];
  bebidas: Bebida[] = [];
  bebidasPedido = signal<Producto[]>([]);
  platosPedido = signal<Producto[]>([]);
  subtotal = computed(() => {
    return this.calcularTotal();
  });

  productoSeleccionado?: Plato | Bebida;
  cantidadSeleccionada = 1;

  paraModificar = false;
  idPedidoParaModificar: number | null = null;

  constructor() {
    addIcons({ remove, add, trash });
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    this.platos = await this.db.obtenerPlatos();
    this.bebidas = await this.db.obtenerBebidas();
    await this.comprobarPedidoExistente();
    this.mostrarSpinner = false;
  }

  mostrarPedido(mostrar: boolean) {
    this.pedidoMostrado = mostrar;
  }

  aumentarCantidad() {
    if (this.cantidadSeleccionada >= 9) {
      return;
    }
    this.cantidadSeleccionada++;
  }

  disminuirCantidad() {
    if (this.cantidadSeleccionada <= 1) {
      return;
    }

    this.cantidadSeleccionada--;
    const a = { id: 4 };
    this.platos.find((p) => p.id === a.id)!.precio;
  }

  calcularTotalProducto(
    producto: Producto,
    lista: 'platos' | 'bebidas'
  ): number {
    const cantidad = producto.cantidad;
    const precio = this[lista].find((p) => p.id === producto.id)!.precio;

    return cantidad * precio;
  }

  calcularTotal(): number {
    let total = 0;

    for (const bebidaPedido of this.bebidasPedido()) {
      const datosBebida = this.bebidas.find(
        (bebida) => bebida.id === bebidaPedido.id
      );
      total += datosBebida!.precio * bebidaPedido.cantidad;
    }

    for (const platoPedido of this.platosPedido()) {
      const datosplato = this.platos.find(
        (plato) => plato.id === platoPedido.id
      );
      total += datosplato!.precio * platoPedido.cantidad;
    }

    return total;
  }

  agregarProducto(producto: Bebida | Plato, tipo: 'bebida' | 'plato') {
    const productoParaAgregar = {
      id: producto.id!,
      nombre: producto.nombre,
      cantidad: this.cantidadSeleccionada,
    };

    let signalProductos: 'bebidasPedido' | 'platosPedido';
    if (tipo === 'plato') {
      signalProductos = 'platosPedido';
    } else {
      signalProductos = 'bebidasPedido';
    }

    const yaExiste =
      this.bebidasPedido().find((bebida) => bebida.id === producto.id) ||
      this.platosPedido().find((plato) => plato.id === producto.id);

    if (yaExiste) {
      this.sumarAProductoExistente(producto, signalProductos);
      this.cantidadSeleccionada = 1;
      return;
    }

    this[signalProductos].update((productosAnteriores) => [
      ...productosAnteriores,
      productoParaAgregar,
    ]);

    this.cantidadSeleccionada = 1;
  }

  sumarAProductoExistente(
    producto: Bebida | Plato,
    signalAModificar: 'bebidasPedido' | 'platosPedido'
  ) {
    this[signalAModificar].update((productosAnteriores) =>
      productosAnteriores.map((productoAnterior) => {
        if (productoAnterior.id !== producto.id) {
          return productoAnterior;
        } // else:
        return {
          id: productoAnterior.id,
          nombre: productoAnterior.nombre,
          cantidad: productoAnterior.cantidad + this.cantidadSeleccionada,
        };
      })
    );
  }

  eliminarProducto(
    producto: Producto,
    signalAModificar: 'bebidasPedido' | 'platosPedido'
  ) {
    const productosFiltrados = this[signalAModificar]().filter(
      (p) => p.id !== producto.id
    );

    this[signalAModificar].set(productosFiltrados);
  }

  async confirmarPedido() {
    const productos = {
      cocina: this.platosPedido(),
      bar: this.bebidasPedido(),
    };

    this.mostrarSpinner = true;

    let error;
    if (this.idPedidoParaModificar && this.idPedidoParaModificar !== null) {
      error = await this.db.modificarPedido(
        this.idPedidoParaModificar,
        productos,
        this.calcularTotal()
      );
    } else {
      error = await this.db.agregarPedido(
        this.auth.userDB()!.id,
        productos,
        this.calcularTotal()
      );
    }

    this.mostrarSpinner = false;

    if (error) {
      this.ui.mostrarToast(
        'No se pudo cargar el pedido. Ocurrió un error inesperado',
        'error'
      );
      return;
    }

    this.enviarNotificaciones();
    this.clientState.setEstado('pedido-realizado');
    this.ui.mostrarToast(
      'Se envió el pedido al mozo. En espera de confirmación',
      'exito'
    );
    this.router.navigateByUrl('/');
  }

  async comprobarPedidoExistente() {
    const { data, error } = await this.db.traerPedidosUsuario(
      this.auth.userDB()?.id || ''
    );

    const pedidosUsuario = data as Pedido[];
    const pedidoActual = pedidosUsuario.find((pedido) => pedido.pago == false);
    if (!pedidoActual) {
      return;
    }

    this.paraModificar = true;
    this.idPedidoParaModificar = pedidoActual.id;
    this.ui.mostrarToast(
      'Se cargó tu pedido actual. Puedes modificarlo como prefieras'
    );

    this.bebidasPedido.set(pedidoActual.productos.bar);
    this.platosPedido.set(pedidoActual.productos.cocina);
  }

  async enviarNotificaciones() {
    const { data, error } = await this.db.buscarTokensMozos();
    if (error || !data) {
      return;
    }

    const mesaCliente = this.auth.userDB()?.mesa || 'desconocida';

    for (const mozo of data) {
      if (mozo.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: `Nuevo pedido - Mesa ${mesaCliente}`,
          cuerpo: `La mesa ${mesaCliente} realizó su pedido. En espera de confirmación`,
          tokenDispositivo: mozo.token_push,
          data: { tipo: TipoNotificacion.ClienteHacePedido },
        });
      }
    }
  }
}
