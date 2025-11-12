import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  ClienteStateService,
  EstadoCliente,
} from '../../../services/cliente-state';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import {
  IonRefresherCustomEvent,
  RefresherCustomEvent,
  RefresherEventDetail,
} from '@ionic/core';
import { addIcons } from 'ionicons';
import { qrCode } from 'ionicons/icons';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { ScanService } from 'src/app/services/scan';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { FormsModule } from '@angular/forms';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import * as L from 'leaflet';
import { IonicModule } from '@ionic/angular';
import { Pedido } from 'src/app/interfaces/pedido';
import { Plato } from 'src/app/interfaces/plato';
import { Bebida } from 'src/app/interfaces/bebida';
import {
  AfterViewInit,
  AfterViewChecked,
  ViewChild,
  ElementRef,
} from '@angular/core';

interface Producto {
  id: number;
  cantidad: number;
  nombre: string;
}

@Component({
  selector: 'app-delivery',
  templateUrl: './delivery.page.html',
  styleUrls: ['./delivery.page.scss'],
  standalone: true,
  imports: [CommonModule, SpinnerComponent, IonicModule, FormsModule],
})
export class DeliveryPage implements AfterViewChecked {
  @ViewChild('modal') modal: any;
  modalAbierto: boolean = false;

  // ====== VISTA Y SELECCIÓN ======
  vistaActual: string = 'menu';
  direccionFinal:
    | { direccion: string; latitud: number; longitud: number }
    | undefined;

  abrirModal() {
    if (!this.modalAbierto) {
      this.modalAbierto = true;
    }
  }

  cerrarModal() {
    this.modalAbierto = false;
  }

  onSegmentChange() {
    if (this.modalAbierto) {
      this.cerrarModal();
    }
  }

  categoriaActual: string = 'platos';
  direccion: string = '';
  latitud: number | null = null;
  longitud: number | null = null;

  // ====== MAPA ======
  @ViewChild('mapDiv') mapDiv!: ElementRef;
  private map!: L.Map;
  private marker: L.Marker | null = null;
  direccionConfirmada: boolean = false;

  // ====== SPINNER Y PEDIDO ======
  mostrarSpinner = false;
  pedidoMostrado = false;

  // ====== PRODUCTOS ======
  platos: Plato[] = [];
  bebidas: Bebida[] = [];
  platosPedido = signal<Producto[]>([]);
  bebidasPedido = signal<Producto[]>([]);
  subtotal = computed(() => this.calcularTotal());

  productoSeleccionado?: Plato | Bebida;
  cantidadSeleccionada = 1;

  // ====== MODIFICACIÓN DE PEDIDO ======
  paraModificar = false;
  idPedidoParaModificar: number | null = null;

  // ====== SERVICIOS ======
  private db = inject(DbService);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private pushNotifications = inject(PushNotificationsService);
  private router = inject(Router);
  private clientState = inject(ClienteStateService);

  constructor() {
    //addIcons({ remove, add, trash });
  }

  // ====================== CICLO DE VIDA ======================
  async ngOnInit() {
    this.mostrarSpinner = true;
    this.platos = await this.db.obtenerPlatos();
    this.bebidas = await this.db.obtenerBebidas();
    await this.comprobarPedidoExistente();
    this.mostrarSpinner = false;
  }

  ngAfterViewChecked() {
    if (this.vistaActual === 'ubicacion') {
      // Si el mapa no existe o fue destruido, inicializarlo
      if (!this.map) {
        this.inicializarMapa();
      }
    } else {
      // Si dejamos la vista de ubicación y hay mapa, destruirlo
      if (this.map) {
        this.map.remove();
        this.map = undefined!;
        this.marker = null;
      }
    }
  }

  cambiarVista(vista: string) {
    console.log();
    this.vistaActual = vista;

    if (vista === 'ubicacion') {
      // Esperar un ciclo para asegurarse que el div existe en el DOM
      setTimeout(() => {
        if (!this.map) {
          this.inicializarMapa();
        }
      }, 100);
    } else {
      // Destruir el mapa al salir
      if (this.map) {
        this.map.remove();
        this.map = undefined!;
        this.marker = null;
      }
    }
  }

  // ====================== MAPA ======================
  inicializarMapa() {
    if (!this.mapDiv) return;

    this.map = L.map(this.mapDiv.nativeElement).setView(
      [-34.6037, -58.3816],
      13
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: 'OpenStreetMap',
    }).addTo(this.map);

    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      this.latitud = lat;
      this.longitud = lng;

      if (this.marker) {
        this.marker.setLatLng(e.latlng);
      } else {
        this.marker = L.marker(e.latlng).addTo(this.map);
      }
    });

    this.map.invalidateSize();
  }

  async confirmarUbicacion() {
    this.direccionConfirmada = true;
    this.vistaActual = 'menu';

    // Verificamos que haya coordenadas
    if (!this.latitud || !this.longitud) {
      this.ui.mostrarToast(
        'Por favor, seleccioná la ubicación en el mapa',
        'error'
      );
      return;
    }

    try {
      // 🔁 Obtener dirección automática (calle y número)
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${this.latitud}&lon=${this.longitud}&format=json&addressdetails=1`;
      const response = await fetch(url);
      const data = await response.json();

      const calle = data.address?.road || '';
      const numero = data.address?.house_number || '';
      const ciudad =
        data.address?.city || data.address?.town || data.address?.village || '';
      const direccionMapa = [calle, numero, ciudad].filter(Boolean).join(' ');

      // 🧩 Concatenar con la dirección que escribió el usuario
      const direccionCombinada = [direccionMapa, ''].filter(Boolean).join(', ');

      // Guardar todo junto
      this.direccionFinal = {
        direccion: direccionCombinada,
        latitud: this.latitud,
        longitud: this.longitud,
      };

      console.log('Dirección final guardada:', this.direccionFinal);
      this.ui.mostrarToast(
        'Pedido registrado con exito sera retirado en:' +
          this.direccionFinal.direccion,
        'exito'
      );
    } catch (error) {
      console.error('Error al obtener dirección:', error);
      this.ui.mostrarToast(
        'No se pudo obtener la dirección. Intentá nuevamente.',
        'error'
      );
    }
  }

  // ====================== CANTIDAD ======================
  aumentarCantidad() {
    if (this.cantidadSeleccionada < 9) this.cantidadSeleccionada++;
  }

  disminuirCantidad() {
    if (this.cantidadSeleccionada > 1) this.cantidadSeleccionada--;
  }

  // ====================== PEDIDO ======================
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
      const datosBebida = this.bebidas.find((b) => b.id === bebidaPedido.id);
      total += datosBebida!.precio * bebidaPedido.cantidad;
    }
    for (const platoPedido of this.platosPedido()) {
      const datosPlato = this.platos.find((p) => p.id === platoPedido.id);
      total += datosPlato!.precio * platoPedido.cantidad;
    }
    return total;
  }

  agregarProducto(producto: Bebida | Plato, tipo: 'bebida' | 'plato') {
    const productoParaAgregar = {
      id: producto.id!,
      nombre: producto.nombre,
      cantidad: this.cantidadSeleccionada,
    };

    const signalProductos: 'bebidasPedido' | 'platosPedido' =
      tipo === 'plato' ? 'platosPedido' : 'bebidasPedido';

    const yaExiste =
      this.bebidasPedido().find((b) => b.id === producto.id) ||
      this.platosPedido().find((p) => p.id === producto.id);

    if (yaExiste) {
      this.sumarAProductoExistente(producto, signalProductos);
      this.cantidadSeleccionada = 1;
      return;
    }

    this[signalProductos].update((prev) => [...prev, productoParaAgregar]);
    this.cantidadSeleccionada = 1;
  }

  sumarAProductoExistente(
    producto: Bebida | Plato,
    signalAModificar: 'bebidasPedido' | 'platosPedido'
  ) {
    this[signalAModificar].update((prev) =>
      prev.map((p) => {
        if (p.id !== producto.id) return p;
        return { ...p, cantidad: p.cantidad + this.cantidadSeleccionada };
      })
    );
  }

  eliminarProducto(
    producto: Producto,
    signalAModificar: 'bebidasPedido' | 'platosPedido'
  ) {
    const filtrados = this[signalAModificar]().filter(
      (p) => p.id !== producto.id
    );
    this[signalAModificar].set(filtrados);
  }

  ConfirmarCambioVita() {
    this.vistaActual = 'ubicacion';
  }

  async confirmarPedido() {
    const productos = {
      cocina: this.platosPedido(),
      bar: this.bebidasPedido(),
    };

    this.mostrarSpinner = true;

    let error;
    // Ensure the final address is set and convert it to the tuple expected by the DB service
    if (!this.direccionFinal) {
      this.mostrarSpinner = false;
      this.ui.mostrarToast(
        'Por favor confirmá tu dirección antes de enviar el pedido',
        'info'
      );
      return;
    }

    const direccionTuple: [string, number, number] = [
      this.direccionFinal.direccion,
      this.direccionFinal.latitud,
      this.direccionFinal.longitud,
    ];

    if (this.idPedidoParaModificar) {
      error = await this.db.modificarPedidoDelivery(
        this.idPedidoParaModificar,
        productos,
        this.calcularTotal(),
        direccionTuple
      );
    } else {
      console.log('Soy nuebvo');
      error = await this.db.agregarPedidoDelivery(
        this.auth.userDB()!.id,
        productos,
        this.calcularTotal(),
        direccionTuple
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
    const pedidoActual = pedidosUsuario.find((p) => p.pago === false);
    if (!pedidoActual) return;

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
    if (error || !data) return;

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

  recargarPagina($event: IonRefresherCustomEvent<RefresherEventDetail>) {
    // Si querés refrescar la página o recargar productos
    $event.detail.complete();
  }

  mostrarPedido(mostrar: boolean) {
    this.pedidoMostrado = mostrar;
  }
}
