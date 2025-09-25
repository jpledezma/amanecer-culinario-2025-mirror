import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonIcon, 
  IonButton, 
  IonBackButton, 
  IonButtons, 
  IonFooter, 
  IonMenuButton, 
  IonMenuToggle 
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-juegos',
  templateUrl: './juegos.page.html',
  styleUrls: ['./juegos.page.scss'],
  standalone: true,
  imports: [
    IonFooter,
    IonButtons,
    IonBackButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonButton,
    IonMenuButton,
    IonMenuToggle
  ]
})
export class JuegosPage implements OnInit {
  router = inject(Router);
  constructor() {}

  ngOnInit() {}

  verSitio(pagina: string){
    this.router.navigate([`/${pagina}`]);
  }
}
