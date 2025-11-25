import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClienteStateService } from '../../../services/cliente-state';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { FormsModule } from '@angular/forms';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import * as L from 'leaflet';
import { Plato } from 'src/app/interfaces/plato';
import { Bebida } from 'src/app/interfaces/bebida';
import {
  IonHeader,
  IonSegment,
  IonLabel,
  IonSegmentButton,
  IonTitle,
  IonContent,
  IonToolbar,
  IonFooter,
  IonButton,
  IonModal,
  IonList,
  IonListHeader,
  IonItem,
  IonIcon,
  IonSegmentContent,
  IonSegmentView,
  IonInput,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { remove, add, trash, reload } from 'ionicons/icons';
import { DeliveryService } from 'src/app/services/db/delivery';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface Producto {
  id: number;
  cantidad: number;
  nombre: string;
}

@Component({
  selector: 'app-delivery-cliente',
  templateUrl: './delivery.page.html',
  styleUrls: ['./delivery.page.scss'],
  standalone: true,
  imports: [
    IonInput,
    CommonModule,
    FormsModule,
    IonIcon,
    IonItem,
    IonListHeader,
    IonList,
    IonModal,
    IonButton,
    IonFooter,
    IonToolbar,
    IonContent,
    IonTitle,
    IonSegmentButton,
    IonLabel,
    IonSegment,
    IonHeader,
    IonSegmentContent,
    IonSegmentView,
    SpinnerComponent,
  ],
})
export class DeliveryClientePage implements OnInit {
  // ====== SERVICIOS ======
  private db = inject(DbService);
  private delivery = inject(DeliveryService);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private pushNotifications = inject(PushNotificationsService);
  private router = inject(Router);
  private clientState = inject(ClienteStateService);
  private http = inject(HttpClient);
  private apiKey =
    'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjdlMDU3MzM5MWEzNjQ3MmViNDAxZjJkMjc2MjI1MGZiIiwiaCI6Im11cm11cjY0In0=';

  // ====== MAPA ======
  verMapa = false;
  private map!: L.Map;
  private marker: L.Marker | null = null;
  direccion?: { calle: string; latitud: number; longitud: number };
  latitud: number | null = null;
  longitud: number | null = null;
  numeroCasa = '';

  // ====== PRODUCTOS ======
  platos: Plato[] = [];
  bebidas: Bebida[] = [];
  platosPedido = signal<Producto[]>([]);
  bebidasPedido = signal<Producto[]>([]);
  subtotal = computed(() => this.calcularTotal());
  tiempoEstimado = computed(() => this.calcularTiempoEstimado());

  productoSeleccionado?: Plato | Bebida;
  cantidadSeleccionada = 1;

  mostrarSpinner = false;
  cargandoUbicacion = false;

  constructor() {
    addIcons({ remove, add, trash, reload });
    const iconRetinaUrl = 'assets/marker-icon-2x.png';
    const iconUrl = 'assets/marker-icon.png';
    const shadowUrl = 'assets/marker-shadow.png';
    const iconDefault = L.icon({
      iconRetinaUrl,
      iconUrl,
      shadowUrl,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41],
    });
    L.Marker.prototype.options.icon = iconDefault;
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    this.platos = await this.db.obtenerPlatos();
    this.bebidas = await this.db.obtenerBebidas();
    this.mostrarSpinner = false;
  }

  // ====================== MAPA ======================
  mostrarMapa() {
    this.verMapa = true;
    setTimeout(() => {
      this.inicializarMapa();
    }, 10);
  }

  ocultarMapa() {
    this.verMapa = false;
    this.map.remove();
    this.map = undefined!;
    this.marker = null;
  }
  inicializarMapa() {
    const mapDiv = document.getElementById('mapDiv');
    if (!mapDiv) return;

    this.map = L.map(mapDiv).setView([-34.6037, -58.3816], 13);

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
    // Verificamos que haya coordenadas
    if (!this.latitud || !this.longitud) {
      return;
    }

    this.cargandoUbicacion = true;
    try {
      // 🔁 Obtener dirección automática (calle y número)
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${this.latitud}&lon=${this.longitud}&format=json&addressdetails=1`;
      const response = await fetch(url);
      const data = await response.json();

      const calle = data.address?.road || '';
      const numero = data.address?.house_number || '';
      const ciudad =
        data.address?.city || data.address?.town || data.address?.village || '';
      const direccionMapa = `${calle}, ${ciudad}`;

      // Guardar todo junto
      this.direccion = {
        calle: direccionMapa,
        latitud: this.latitud,
        longitud: this.longitud,
      };

      this.ui.mostrarToast(
        `Dirección seleccionada exitosamente: ${this.numeroCasa}, ${direccionMapa}`,
        'exito'
      );
      this.ocultarMapa();
    } catch (error) {
      console.error('Error al obtener dirección:', error);
      this.ui.mostrarToast(
        'No se pudo obtener la dirección. Intentá nuevamente.',
        'error'
      );
    } finally {
      this.cargandoUbicacion = false;
    }
  }

  // ====================== PEDIDO ======================
  aumentarCantidad() {
    if (this.cantidadSeleccionada < 9) this.cantidadSeleccionada++;
  }

  disminuirCantidad() {
    if (this.cantidadSeleccionada > 1) this.cantidadSeleccionada--;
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
      const datosBebida = this.bebidas.find((b) => b.id === bebidaPedido.id);
      total += datosBebida!.precio * bebidaPedido.cantidad;
    }
    for (const platoPedido of this.platosPedido()) {
      const datosPlato = this.platos.find((p) => p.id === platoPedido.id);
      total += datosPlato!.precio * platoPedido.cantidad;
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

  async confirmarPedido() {
    const respuesta = await this.ui.mostrarActionSheetAceptarCancelar(
      '¿Confirmar pedido?',
      'success'
    );
    if (respuesta !== true) {
      return;
    }

    const productos = {
      cocina: this.platosPedido(),
      bar: this.bebidasPedido(),
    };

    this.mostrarSpinner = true;
    const { distanciaKm, tiempoMinutos } =
      await this.calcularDistanciaYTiempo();

    const error = await this.delivery.crearPedido(
      this.auth.userDB()!.id,
      productos,
      this.calcularTotal(),
      { ...this.direccion!, numero: +this.numeroCasa },
      distanciaKm,
      tiempoMinutos
    );
    this.mostrarSpinner = false;

    if (error) {
      this.ui.mostrarToast(
        'No se pudo cargar el pedido. Ocurrió un error inesperado',
        'error'
      );
      return;
    }

    this.enviarNotificaciones();
    this.clientState.setEstado('pedido-delivery-realizado');
    this.ui.mostrarToast(
      'Se envió el pedido. En espera de confirmación',
      'exito'
    );
    this.router.navigateByUrl('/');
  }

  async enviarNotificaciones() {
    const { data, error } = await this.db.buscarTokensSupervisores();
    if (error || !data) return;

    const nombreCliente = `${this.auth.userDB()?.nombre} ${
      this.auth.userDB()?.apellido
    }`;

    for (const supervisor of data) {
      if (supervisor.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: 'Nuevo pedido a domicilio',
          cuerpo: `El cliente ${nombreCliente} realizó un pedido. En espera de confirmación`,
          tokenDispositivo: supervisor.token_push,
          data: { tipo: TipoNotificacion.ClienteHacePedido },
        });
      }
    }
  }

  async calcularDistanciaYTiempo(): Promise<{
    distanciaKm: number;
    tiempoMinutos: number;
  }> {
    // ubicacion del restaurante
    const origen = [-34.66251759431584, -58.36466224011462];
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${this.apiKey}&start=${origen[1]},${origen[0]}&end=${this.longitud},${this.latitud}`;

    try {
      const res: any = await firstValueFrom(this.http.get(url));
      const segment = res.features[0].properties.segments[0];
      const distanciaKm = +(segment.distance / 1000).toFixed(2);
      const tiempoMinutos = Math.trunc(
        +segment.duration / 60 + this.tiempoEstimado()
      );
      return { distanciaKm, tiempoMinutos };
    } catch (_) {
      return { distanciaKm: 0, tiempoMinutos: 0 };
    }
  }
}
