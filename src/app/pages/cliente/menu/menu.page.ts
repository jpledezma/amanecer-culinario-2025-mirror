import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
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
import { Motion } from '@capacitor/motion';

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
export class MenuPage implements OnInit, OnDestroy {
  private db = inject(DbService);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private pushNotifications = inject(PushNotificationsService);
  private router = inject(Router);
  private clientState = inject(ClienteStateService);

  mostrarSpinner = false;
  pedidoMostrado = false;
  detectarMovimiento = {
    horizontal: true,
    vertical: true,
    cortoDerecha: true,
    cortoIzquierda: true,
  };
  timeouts: {
    izquierda?: NodeJS.Timeout;
    derecha?: NodeJS.Timeout;
  } = {};

  platos: Plato[] = [];
  bebidas: Bebida[] = [];
  bebidasPedido = signal<Producto[]>([]);
  platosPedido = signal<Producto[]>([]);
  subtotal = computed(() => {
    return this.calcularTotal();
  });
  tiempoEstimado = computed(() => {
    return this.calcularTiempoEstimado();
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
    this.agregarListenerMovimientos();
    this.mostrarSpinner = false;
  }

  ngOnDestroy() {
    Motion.removeAllListeners();
  }

  mostrarPedido(mostrar: boolean) {
    this.pedidoMostrado = mostrar;
  }

  cambiarFoto(direccion: 'derecha' | 'izquierda') {
    const contenedoresFotos = document.querySelectorAll('.carrousel');
    contenedoresFotos.forEach((contenedor) => {
      const scrollActual = contenedor.scrollLeft;
      const anchoImagen = contenedor.clientWidth;
      const desplazamiento =
        direccion === 'derecha' ? anchoImagen : -anchoImagen;

      contenedor.scroll({
        left: scrollActual + desplazamiento,
        behavior: 'smooth',
      });
    });
  }

  cambiarProducto(direccion: 'arriba' | 'abajo' | 'inicio') {
    const contenedoresProductos = document.querySelectorAll('.productos');
    // Lo pordía separar para cada uno, pero meh...
    contenedoresProductos.forEach((contenedor) => {
      const scrollActual = contenedor.scrollTop;
      const alturaCard = contenedor.clientHeight;
      let posicion;
      if (direccion === 'arriba') {
        posicion = scrollActual - alturaCard;
      } else if (direccion === 'abajo') {
        posicion = scrollActual + alturaCard;
      } else {
        posicion = 0;
      }

      contenedor.scroll({
        top: posicion,
        behavior: 'smooth',
      });
    });
  }

  agregarListenerMovimientos() {
    Motion.addListener('orientation', (event) => {
      // Vertical
      if (event.beta > -5 && event.beta < 5) {
        this.detectarMovimiento.vertical = true;
      }

      if (event.beta > 30 && this.detectarMovimiento.vertical) {
        this.cambiarProducto('abajo');
        this.detectarMovimiento.vertical = false;
      }

      if (event.beta < -30 && this.detectarMovimiento.vertical) {
        this.cambiarProducto('arriba');
        this.detectarMovimiento.vertical = false;
      }

      // Horizontal
      if (event.gamma > -5 && event.gamma < 5) {
        this.detectarMovimiento.horizontal = true;
      }

      if (event.gamma > 30 && this.detectarMovimiento.horizontal) {
        this.cambiarFoto('derecha');
        this.detectarMovimiento.horizontal = false;
      }

      if (event.gamma < -30 && this.detectarMovimiento.horizontal) {
        this.cambiarFoto('izquierda');
        this.detectarMovimiento.horizontal = false;
      }

      if (event.gamma < -15 && this.detectarMovimiento.cortoIzquierda) {
        this.timeouts.izquierda = setTimeout(() => {
          this.detectarMovimiento.cortoIzquierda = true;
          this.detectarMovimiento.cortoDerecha = true;
        }, 500);
        this.detectarMovimiento.cortoIzquierda = false;
        if (
          !this.detectarMovimiento.cortoDerecha &&
          !this.detectarMovimiento.cortoIzquierda
        ) {
          this.cambiarProducto('inicio');
        }
      }

      if (event.gamma > 15 && this.detectarMovimiento.cortoDerecha) {
        this.timeouts.izquierda = setTimeout(() => {
          this.detectarMovimiento.cortoDerecha = true;
          this.detectarMovimiento.cortoIzquierda = true;
        }, 500);
        this.detectarMovimiento.cortoDerecha = false;
        if (
          !this.detectarMovimiento.cortoDerecha &&
          !this.detectarMovimiento.cortoIzquierda
        ) {
          this.cambiarProducto('inicio');
        }
      }
    });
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

  calcularTiempoEstimado() {
    let tiempoMaximo = 0;

    for (const bebidaPedido of this.bebidasPedido()) {
      const datosBebida = this.bebidas.find(
        (bebida) => bebida.id === bebidaPedido.id
      );
      if (datosBebida && datosBebida?.tiempo_elaboracion > tiempoMaximo) {
        tiempoMaximo = datosBebida.tiempo_elaboracion;
      }
    }

    for (const platoPedido of this.platosPedido()) {
      const datosPlato = this.platos.find(
        (plato) => plato.id === platoPedido.id
      );
      if (datosPlato && datosPlato?.tiempo_elaboracion > tiempoMaximo) {
        tiempoMaximo = datosPlato.tiempo_elaboracion;
      }
    }

    return tiempoMaximo;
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
