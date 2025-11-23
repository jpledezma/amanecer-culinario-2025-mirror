import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChartData, ChartType, ChartOptions } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';
import { DbService } from 'src/app/services/db';
import { Opinion } from 'src/app/interfaces/opinion';
import { AgregarOpinionComponent } from 'src/app/components/forms/agregar-opinion/agregar-opinion.component';
import { AuthService } from 'src/app/services/auth';
import { UiService } from 'src/app/services/ui';
import { IonicModule } from '@ionic/angular';
import { ClienteStateService } from 'src/app/services/cliente-state';
import { DeliveryService } from 'src/app/services/db/delivery';

@Component({
  selector: 'app-opiniones',
  templateUrl: './opiniones.page.html',
  styleUrls: ['./opiniones.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AgregarOpinionComponent,
    IonicModule,
    NgChartsModule,
  ],
})
export class OpinionesPage implements OnInit {
  db = inject(DbService);
  router = inject(Router);
  auth = inject(AuthService);
  delivery = inject(DeliveryService);
  ui = inject(UiService);
  estadoCliente = inject(ClienteStateService);

  opiniones: Opinion[] = [];
  mostrarFormOpinion = false;
  categorias = ['Excelente', 'Muy Bueno', 'Bueno', 'Regular', 'Malo'];
  valores = [0, 0, 0, 0, 0];
  valoresPrecio = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  valoresAtencion = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  valoresSatisfaccion = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  valoresHigiene = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  tipoGrafico: ChartType = 'bar';

  pieChartData!: ChartData<'pie'>;
  barChartData!: ChartData<'bar'>;
  lineChartData!: ChartData<'line'>;

  paginaActual = 1;
  itemsPorPagina = 4;

  apto_agregar_opinion = false;
  vistaActual: any;
  conteos = {
    precio: Array(10).fill(0),
    atencion: Array(10).fill(0),
    higiene: Array(10).fill(0),
    satisfaccion: Array(10).fill(0),
  };

  async ngOnInit() {
    this.vistaActual = 'opiniones';
    await this.recargarOpiniones();
    await this.verificarPermisoOpinion();
    await this.cargarOpiniones();
    this.generarGraficos('higiene');
  }

  async verificarPermisoOpinion() {
    const idUsuario = this.auth.userDB()?.id;
    if (!idUsuario || !this.estadoCliente.puedeAgregarOpinion()) {
      this.apto_agregar_opinion = false;
      return;
    }

    const [{ data: pedidos }, { data: pedidosDelivery }] = await Promise.all([
      this.db.traerPedidosUsuario(idUsuario),
      this.delivery.traerPedidosUsuario(idUsuario),
    ]);

    if (pedidos) {
      this.apto_agregar_opinion = pedidos.some(
        (p) => p.entregado === true && p.pago !== true
      );
      return;
    }

    if (pedidosDelivery) {
      this.apto_agregar_opinion = pedidosDelivery.some(
        (p) => p.entregado === true && p.pago !== true
      );
      return;
    }
  }

  abrirFormOpinion() {
    this.mostrarFormOpinion = true;
  }

  async cerrarFormOpinion() {
    this.mostrarFormOpinion = false;
    await this.recargarOpiniones();
    await this.verificarPermisoOpinion();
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
      higiene: 'Higiene',
      atencion: 'Atención',
      precio: 'Precio',
      satisfaccion: 'Satisfacción general',
    };
    return mapa[key] || key;
  }

  //opiniones: any[] = [];

  get chartOptions(): ChartOptions {
    const opcionesBase: ChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#ccc',
            font: { size: 18 },
          },
        },
      },
    };

    if (this.tipoGrafico === 'bar' || this.tipoGrafico === 'line') {
      return {
        ...opcionesBase,
        scales: {
          x: {
            ticks: {
              color: '#ccc',
              font: { size: 16 },
              maxRotation: 0,
              minRotation: 0,
            },
            grid: {
              color: 'rgba(255,255,255,0.1)',
            },
          },
          y: {
            ticks: {
              color: '#ccc',
              font: { size: 16 },
              precision: 0,
            },
            grid: {
              color: 'rgba(255,255,255,0.1)',
            },
          },
        },
      };
    }

    // Grafico de torta
    if (this.tipoGrafico === 'pie') {
      return {
        ...opcionesBase,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: '#ccc',
              boxWidth: 20,
              boxHeight: 20,
              font: { size: 20 },
            },
          },
        },
      };
    }

    return opcionesBase;
  }

  constructor() {}

  async cargarOpiniones() {
    try {
      const opiniones = await this.db.obtenerOpiniones();
      this.opiniones = opiniones ?? [];
      this.conteos = {
        precio: Array(10).fill(0),
        atencion: Array(10).fill(0),
        higiene: Array(10).fill(0),
        satisfaccion: Array(10).fill(0),
      };

      this.opiniones.forEach((op) => {
        const estrellas = Number(op.estrellas);
        const punt = op.puntuaciones ?? {};
        const precio = Number(punt['precio'] ?? 0);
        const atencion = Number(punt['atencion'] ?? 0);
        const higiene = Number(punt['higiene'] ?? 0);
        const satisfaccion = Number(punt['satisfaccion'] ?? 0);
        if (precio >= 1 && precio <= 10) this.conteos.precio[precio]++;
        if (atencion >= 1 && atencion <= 10) this.conteos.atencion[atencion]++;
        if (higiene >= 1 && higiene <= 10) this.conteos.higiene[higiene]++;
        if (satisfaccion >= 1 && satisfaccion <= 10)
          this.conteos.satisfaccion[satisfaccion]++;

        if (estrellas >= 1 && estrellas <= 5) {
          this.valores[5 - estrellas]++;
        }
      });
    } catch (error) {
      console.error('Error al cargar opiniones:', error);
    }
  }

  generarGraficos(
    tipo: 'precio' | 'atencion' | 'higiene' | 'satisfaccion' | 'estrellas'
  ) {
    const coloresBase = [
      '#c0392b',
      '#7f8c8d',
      '#d35400',
      '#1abc9c',
      '#9b59b6',
      '#e74c3c',
      '#e67e22',
      '#3498db',
      '#f1c40f',
      '#2ecc71',
    ];
    let datos: number[] = [];
    let colores = [...coloresBase];
    if (tipo === 'estrellas') {
      this.categorias = ['Excelente', 'Muy Bueno', 'Bueno', 'Regular', 'Malo'];
      colores = ['#2ecc71', '#f1c40f', '#3498db', '#e67e22', '#e74c3c'];
      datos = this.valores;
    } else {
      this.categorias = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
      datos = this.conteos[tipo];
    }

    this.pieChartData = {
      labels: this.categorias,
      datasets: [
        {
          data: [...datos],
          backgroundColor: colores,
        },
      ],
    };

    this.barChartData = {
      labels: this.categorias,
      datasets: [
        {
          label: 'Satisfacción del Cliente',
          data: [...datos],
          backgroundColor: colores,
        },
      ],
    };

    this.lineChartData = {
      labels: this.categorias,
      datasets: [
        {
          label: 'Evolución de Opiniones',
          data: [...datos],
          borderColor: '#ff7f11',
          fill: false,
          tension: 0.3,
        },
      ],
    };
  }

  get chartData(): ChartData {
    switch (this.tipoGrafico) {
      case 'pie':
        return this.pieChartData;
      case 'bar':
        return this.barChartData;
      case 'line':
        return this.lineChartData;
      default:
        return this.barChartData;
    }
  }

  cambiarTipo(tipo: ChartType | undefined) {
    if (!tipo) return;
    this.tipoGrafico = tipo;
  }
}
