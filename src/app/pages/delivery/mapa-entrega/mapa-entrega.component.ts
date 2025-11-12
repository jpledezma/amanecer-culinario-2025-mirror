import { Component, inject, OnInit } from '@angular/core';
import * as L from 'leaflet';
import axios from 'axios';
import {
  IonTitle,
  IonToolbar,
  IonHeader,
  IonContent,
  IonButton,
} from '@ionic/angular/standalone';
import { HttpClient } from '@angular/common/http';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-mapa-entrega',
  templateUrl: './mapa-entrega.component.html',
  styleUrls: ['./mapa-entrega.component.scss'],
  imports: [IonTitle, IonToolbar, IonHeader, IonContent, IonButton],
})
export class MapaEntregaComponent implements OnInit {
  dbService = inject(DbService);
  private map!: L.Map;
  pedido: any;

  private apiKey =
    'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjdlMDU3MzM5MWEzNjQ3MmViNDAxZjJkMjc2MjI1MGZiIiwiaCI6Im11cm11cjY0In0=';

  private destino: L.LatLngExpression | null = null;
  distanciaKm = 0;
  duracionMin = 0;

  constructor(private http: HttpClient) {}

  // ===========================
  // 1️⃣ Trae pedido y luego inicia mapa
  // ===========================
  async ngOnInit() {
    try {
      const { data, error } = await this.dbService.traerPedidosParaEntregar();

      if (error) {
        console.error('Error al traer pedidos para entregar:', error);
        return;
      }

      if (data && data.length > 0) {
        this.pedido = data[0];

        const direccion =
          typeof this.pedido.direccion === 'string'
            ? JSON.parse(this.pedido.direccion)
            : this.pedido.direccion;

        if (Array.isArray(direccion) && direccion.length >= 3) {
          const [, latitud, longitud] = direccion;
          this.destino = [latitud, longitud];
          console.log('Destino actualizado:', this.destino);

          // ✅ Una vez que tenemos destino, iniciamos el mapa
          this.obtenerUbicacionActual();
        } else {
          console.warn('La dirección no tiene el formato esperado');
        }
      } else {
        console.warn('No hay pedidos para entregar');
      }
    } catch (e) {
      console.error('Error inesperado al inicializar:', e);
    }
  }

  // ===========================
  // 2️⃣ Obtener ubicación del usuario (solo se llama después de tener destino)
  // ===========================
  obtenerUbicacionActual(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;

          // Inicializamos el mapa
          this.inicializarMapa(lat, lng);

          if (this.destino) {
            this.calcularRuta([lat, lng], this.destino);
          } else {
            console.warn('No hay destino definido aún');
          }
        },
        (err) => {
          console.warn('No se pudo obtener la ubicación:', err);

          const lat = -34.66251759431584;
          const lng = -58.36466224011462; // fallback Mendoza
          this.inicializarMapa(lat, lng);

          if (this.destino) {
            this.calcularRuta([lat, lng], this.destino);
          }
        }
      );
    } else {
      alert('Geolocalización no soportada por el navegador.');
    }
  }

  // ===========================
  // 3️⃣ Inicializar mapa
  // ===========================
  inicializarMapa(lat: number, lng: number): void {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) {
      console.error('Contenedor del mapa no encontrado.');
      return;
    }

    if (this.map) {
      this.map.remove(); // evita duplicados si se reinicia
    }

    this.map = L.map(mapContainer).setView([lat, lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    L.marker([lat, lng], { title: 'Tu ubicación' }).addTo(this.map);
  }

  // ===========================
  // 4️⃣ Calcular y dibujar ruta
  // ===========================
  calcularRuta(origen: [number, number], destino: L.LatLngExpression): void {
    const [destLat, destLng] = destino as [number, number];
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${this.apiKey}&start=${origen[1]},${origen[0]}&end=${destLng},${destLat}`;

    this.http.get<any>(url).subscribe({
      next: (res) => {
        const geometry = res.features[0].geometry.coordinates;
        const distancia =
          res.features[0].properties.segments[0].distance / 1000;
        const duracion = res.features[0].properties.segments[0].duration / 60;

        this.distanciaKm = +distancia.toFixed(2);
        this.duracionMin = +duracion.toFixed(1);

        const ruta = geometry.map((coord: any) => [coord[1], coord[0]]);
        const polyline = L.polyline(ruta, { color: 'blue' }).addTo(this.map);
        this.map.fitBounds(polyline.getBounds());

        L.marker(destino, { title: 'Destino' }).addTo(this.map);
      },
      error: (err) => {
        console.error('Error al calcular la ruta:', err);
      },
    });
  }
}
