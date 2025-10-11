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
    try {
      this.opiniones = await this.db.obtenerOpiniones();

      const {
        data: { user },
      } = await this.auth.supabase.auth.getUser();

      if (!user) {
        this.apto_agregar_opinion = false;
        return;
      }
      const { data: pedidos, error } = await this.db.traerPedidosUsuario(
        user.id
      );

      if (error) {
        this.apto_agregar_opinion = false;
        return;
      }

      if (!pedidos || pedidos.length === 0) {
        this.apto_agregar_opinion = false;
        return;
      }

      const pedidoEntregado = pedidos.some(
        (pedido: any) =>
          pedido.entregado === true || pedido.entregado === 'true'
      );
      this.apto_agregar_opinion = pedidoEntregado;
    } catch (err) {
      this.apto_agregar_opinion = false;
    }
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
    if (this.paginaActual < this.totalPaginas()) {
      this.paginaActual++;
    }
  }

  paginaAnterior() {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    }
  }
}
