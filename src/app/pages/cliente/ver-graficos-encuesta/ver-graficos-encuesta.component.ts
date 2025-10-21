import { Component, OnInit } from '@angular/core';
import { ChartData, ChartType, ChartOptions } from 'chart.js';
import { DbService } from 'src/app/services/db';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { NgChartsModule } from 'ng2-charts';

@Component({
  selector: 'app-ver-graficos-encuesta',
  standalone: true,
  imports: [CommonModule, IonicModule, NgChartsModule],
  templateUrl: './ver-graficos-encuesta.component.html',
  styleUrls: ['./ver-graficos-encuesta.component.scss'],
})
export class VerGraficosEncuestaComponent implements OnInit {
  opiniones: any[] = [];

  categorias = ['Excelente', 'Muy Bueno', 'Bueno', 'Regular', 'Malo'];
  valores = [0, 0, 0, 0, 0];

  tipoGrafico: ChartType = 'bar';

  pieChartData!: ChartData<'pie'>;
  barChartData!: ChartData<'bar'>;
  lineChartData!: ChartData<'line'>;

  get chartOptions(): ChartOptions {
    const opcionesBase: ChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#ccc',
            font: { size: 12 },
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
              font: { size: 11 },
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
              font: { size: 11 },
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
              boxWidth: 12,
            },
          },
        },
      };
    }

    return opcionesBase;
  }

  constructor(private db: DbService) {}

  async ngOnInit() {
    await this.cargarOpiniones();
    this.generarGraficos();
  }

  async cargarOpiniones() {
    try {
      const opiniones = await this.db.obtenerOpiniones();
      this.opiniones = opiniones ?? [];

      this.opiniones.forEach((op) => {
        const estrellas = Number(op.estrellas);
        if (estrellas >= 1 && estrellas <= 5) {
          this.valores[5 - estrellas]++;
        }
      });

      console.log('Distribución de opiniones:', this.valores);
    } catch (error) {
      console.error('Error al cargar opiniones:', error);
    }
  }

  generarGraficos() {
    const colores = ['#2ecc71', '#f1c40f', '#3498db', '#e67e22', '#e74c3c'];

    this.pieChartData = {
      labels: this.categorias,
      datasets: [
        {
          data: [...this.valores],
          backgroundColor: colores,
        },
      ],
    };

    this.barChartData = {
      labels: this.categorias,
      datasets: [
        {
          label: 'Satisfacción del Cliente',
          data: [...this.valores],
          backgroundColor: colores,
        },
      ],
    };

    this.lineChartData = {
      labels: this.categorias,
      datasets: [
        {
          label: 'Evolución de Opiniones',
          data: [...this.valores],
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
