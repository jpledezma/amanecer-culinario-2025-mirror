import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonIcon,
  IonButtons,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { Plato } from 'src/app/interfaces/plato';
import { Bebida } from 'src/app/interfaces/bebida';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
  standalone: true,
  imports: [
    IonButtons,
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
export class MenuPage implements OnInit {
  db = inject(DbService);

  platos: Plato[] = [];
  bebidas: Bebida[] = [];

  paginaActual = 1;
  itemsPorPagina = 5;

  indexFotosPlatos: number[] = [];
  indexFotosBebidas: number[] = [];

  constructor() {}

  async ngOnInit() {
    const platosRaw = await this.db.obtenerPlatos();
    const bebidasRaw = await this.db.obtenerBebidas();

    // Parseamos los arrays de fotos
    this.platos = platosRaw.map((p) => ({
      ...p,
      url_fotos: JSON.parse(p.url_fotos),
    }));
    this.bebidas = bebidasRaw.map((b) => ({
      ...b,
      url_fotos: JSON.parse(b.url_fotos),
    }));

    // Inicializamos los índices
    this.indexFotosPlatos = this.platos.map(() => 0);
    this.indexFotosBebidas = this.bebidas.map(() => 0);

    // Carrusel automático
    this.platos.forEach((_, i) => {
      setInterval(() => {
        this.indexFotosPlatos[i] =
          (this.indexFotosPlatos[i] + 1) % this.platos[i].url_fotos.length;
      }, 3000); // 3 segundos por foto
    });

    this.bebidas.forEach((_, i) => {
      setInterval(() => {
        this.indexFotosBebidas[i] =
          (this.indexFotosBebidas[i] + 1) % this.bebidas[i].url_fotos.length;
      }, 3000);
    });
  }

  PlatosPaginadas() {
    const start = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.platos.slice(start, start + this.itemsPorPagina);
  }

  BebidasPaginadas() {
    const start = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.bebidas.slice(start, start + this.itemsPorPagina);
  }

  totalPlatos() {
    return Math.ceil(this.platos.length / this.itemsPorPagina);
  }

  totalBebidas() {
    return Math.ceil(this.bebidas.length / this.itemsPorPagina);
  }

  siguientePagina() {
    if (this.paginaActual < this.totalPlatos()) this.paginaActual++;
  }

  paginaAnterior() {
    if (this.paginaActual > 1) this.paginaActual--;
  }

  // Manual (botones)
  siguienteFotoPlato(i: number) {
    this.indexFotosPlatos[i] =
      (this.indexFotosPlatos[i] + 1) % this.platos[i].url_fotos.length;
  }

  anteriorFotoPlato(i: number) {
    const len = this.platos[i].url_fotos.length;
    this.indexFotosPlatos[i] = (this.indexFotosPlatos[i] - 1 + len) % len;
  }

  siguienteFotoBebida(i: number) {
    this.indexFotosBebidas[i] =
      (this.indexFotosBebidas[i] + 1) % this.bebidas[i].url_fotos.length;
  }

  anteriorFotoBebida(i: number) {
    const len = this.bebidas[i].url_fotos.length;
    this.indexFotosBebidas[i] = (this.indexFotosBebidas[i] - 1 + len) % len;
  }
}
