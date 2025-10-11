import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-pago-mozo',
  templateUrl: './pago-mozo.component.html',
  styleUrls: ['./pago-mozo.component.scss'],
  imports: [
    IonContent,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
  ],
})
export class PagoMozoComponent implements OnInit {
  router = inject(Router);

  constructor() {}

  ngOnInit() {}

  Volver() {
    this.router.navigate(['/mozo/inicio']);
  }
}
