import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DbService } from 'src/app/services/db';
import { Opinion } from 'src/app/interfaces/opinion';
import { AgregarOpinionComponent } from 'src/app/components/forms/agregar-opinion/agregar-opinion.component';
import { AuthService } from 'src/app/services/auth';
import { UiService } from 'src/app/services/ui';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonModal,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-opiniones',
  templateUrl: './opiniones.page.html',
  styleUrls: ['./opiniones.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonModal,
    IonIcon,
    AgregarOpinionComponent,
  ],
})
export class OpinionesPage implements OnInit {
  db = inject(DbService);
  router = inject(Router);
  auth = inject(AuthService);
  ui = inject(UiService);

  opiniones: Opinion[] = [];
  mostrarFormOpinion = false;

  paginaActual = 1;
  itemsPorPagina = 3;

  apto_agregar_opinion = false;

  async ngOnInit() {
    await this.recargarOpiniones();
    await this.verificarPermisoOpinion();
  }

  async verificarPermisoOpinion() {
    const {
      data: { user },
    } = await this.auth.supabase.auth.getUser();
    if (!user) {
      this.apto_agregar_opinion = false;
      return;
    }

    const { data: pedidos, error } = await this.db.traerPedidosUsuario(user.id);
    if (error || !pedidos || pedidos.length === 0) {
      this.apto_agregar_opinion = false;
      return;
    }

    this.apto_agregar_opinion = pedidos.some(
      (pedido: any) => pedido.entregado === true || pedido.entregado === 'true'
    );
  }

  abrirFormOpinion() {
    this.mostrarFormOpinion = true;
  }

  cerrarFormOpinion() {
    this.mostrarFormOpinion = false;
    this.recargarOpiniones();
  }

  async recargarOpiniones() {
    this.opiniones = await this.db.obtenerOpiniones();
  }

  opinionesPaginadas() {
    const start = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.opiniones.slice(start, start + this.itemsPorPagina);
  }

  totalPaginas() {
    return Math.ceil(this.opiniones.length / this.itemsPorPagina);
  }

  siguientePagina() {
    if (this.paginaActual < this.totalPaginas()) this.paginaActual++;
  }

  paginaAnterior() {
    if (this.paginaActual > 1) this.paginaActual--;
  }

  /** Devuelve las claves del JSON de puntuaciones */
  obtenerClavesPuntuaciones(puntuaciones: Record<string, number>): string[] {
    return Object.keys(puntuaciones);
  }

  /** Formatea las claves del JSON para mostrar títulos legibles */
  formatearClave(key: string): string {
    const mapa: Record<string, string> = {
      limpieza: 'Limpieza',
      atencion: 'Atención',
      precio: 'Precio',
      satisfaccion: 'Satisfacción general',
    };
    return mapa[key] || key;
  }
}
