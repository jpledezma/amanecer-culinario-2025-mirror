import { Component, inject, input, OnInit } from '@angular/core';
import { SpinnerComponent } from '../spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import * as L from 'leaflet';
import { IonContent } from '@ionic/angular/standalone';
import { Geolocation } from '@capacitor/geolocation';

@Component({
  selector: 'app-ver-mapa',
  templateUrl: './ver-mapa.component.html',
  styleUrls: ['./ver-mapa.component.scss'],
  imports: [IonContent, SpinnerComponent],
})
export class VerMapaComponent implements OnInit {
  private ui = inject(UiService);
  http = inject(HttpClient);
  private comunicacionComponentes = inject(ComunicacionComponentesService);
  private apiKey =
    'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjdlMDU3MzM5MWEzNjQ3MmViNDAxZjJkMjc2MjI1MGZiIiwiaCI6Im11cm11cjY0In0=';

  latitudPedido = input<number>(0);
  longitudPedido = input<number>(0);

  latitudOrigen = -34.66251759431584;
  longitudOrigen = -58.36466224011462;

  map!: L.Map;
  iconoMarcador: L.Icon;

  distanciaKm: number = 0;
  tiempoMinutos: number = 0;
  mostrarSpinner = false;

  constructor() {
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
    this.iconoMarcador = iconDefault;
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.obtenerUbicacionActual();

    const ruta = await this.calcularRuta();
    this.mostrarSpinner = false;

    if (!ruta) {
      this.ui.mostrarToast(
        'No se pudo obtener la ubicación del pedido',
        'error'
      );
      this.comunicacionComponentes.setModalVerMapaAbierto(false);
      return;
    }

    setTimeout(() => {
      this.inicializarMapa();
      this.dibujarRuta(ruta);
    }, 50);
  }

  async obtenerUbicacionActual() {
    let permisoAceptado = false;
    try {
      const estadoActual = await Geolocation.requestPermissions();
      if (estadoActual.location === 'granted') {
        permisoAceptado = true;
      } else {
        const respuestaPermiso = await Geolocation.requestPermissions();
        if (respuestaPermiso.location === 'granted') {
          permisoAceptado = true;
        }
      }
    } catch (_) {}

    if (!permisoAceptado) {
      this.ui.mostrarToast(
        'No se permitió el acceso a la ubicación. Usando el restaurante en su lugar'
      );
    }

    try {
      const coordenadas = (await Geolocation.getCurrentPosition()).coords;
      this.latitudOrigen = coordenadas.latitude;
      this.longitudOrigen = coordenadas.longitude;
    } catch (error) {
      this.ui.mostrarToast(
        'No se pudo leer la ubicación. Usando el restaurante en su lugar.',
        'error'
      );
    }
  }

  inicializarMapa() {
    const mapContainer = document.getElementById('map');
    const lat = this.latitudOrigen;
    const lng = this.longitudOrigen;

    if (this.map) {
      this.map.remove(); // evita duplicados si se reinicia
    }

    this.map = L.map(mapContainer!).setView([lat, lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    L.marker([lat, lng], { title: 'Tu ubicación' }).addTo(this.map);
  }

  async calcularRuta(): Promise<any> {
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${
      this.apiKey
    }&start=${this.longitudOrigen},${
      this.latitudOrigen
    }&end=${this.longitudPedido()},${this.latitudPedido()}`;

    const peticion = this.http.get(url);
    try {
      const res: any = await firstValueFrom(peticion);
      const geometry = res.features[0].geometry.coordinates;
      const distancia = res.features[0].properties.segments[0].distance / 1000;
      const duracion = res.features[0].properties.segments[0].duration / 60;

      this.distanciaKm = +distancia.toFixed(2);
      this.tiempoMinutos = Math.round(+duracion);

      const ruta = geometry.map((coord: any) => [coord[1], coord[0]]);
      return ruta;
    } catch (error) {
      return null;
    }
  }

  dibujarRuta(ruta: any) {
    const polyline = L.polyline(ruta, { color: 'blue' }).addTo(this.map);
    this.map.fitBounds(polyline.getBounds());

    const icono = L.icon({
      ...this.iconoMarcador.options,
      iconUrl: 'assets/marker-icon-2x-red.png',
      iconRetinaUrl: 'assets/marker-icon-red.png',
    });

    L.marker([this.latitudPedido(), this.longitudPedido()], {
      title: 'Destino',
      icon: icono,
    }).addTo(this.map);
  }
}
