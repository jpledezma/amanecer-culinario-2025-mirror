import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCardContent,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonFooter,
} from '@ionic/angular/standalone';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { Mesa } from 'src/app/interfaces/mesa';

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.page.html',
  styleUrls: ['./mesas.page.scss'],
  standalone: true,
  imports: [
    IonFooter,
    IonRefresherContent,
    IonRefresher,
    IonCardTitle,
    IonCardHeader,
    IonCard,
    IonText,
    IonCardContent,
    IonToolbar,
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    SpinnerComponent,
  ],
})
export class MesasPage implements OnInit {
  db = inject(DbService);
  ui = inject(UiService);

  mostrarSpinner = false;
  mesas: Mesa[] = [];
  constructor() {}

  async ngOnInit() {
    this.mostrarSpinner = true;
    await this.cargarMesas();
    this.mostrarSpinner = false;
  }

  async recargarPagina(event: RefresherCustomEvent) {
    await this.cargarMesas();
    event.target.complete();
  }

  async cargarMesas() {
    const { data, error } = await this.db.traerMesas();
    if (!data || error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }
    this.mesas = data;
  }
}
