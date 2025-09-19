import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-bar-tender',
  templateUrl: './bar-tender.component.html',
  styleUrls: ['./bar-tender.component.scss'],
  imports: [CommonModule, IonicModule, RouterLink],
})
export class BarTenderComponent  implements OnInit {
  colorMensaje = 'red';
  mensaje = '';
  constructor() { }

  ngOnInit() {}


  async CreateDrink() {
    console.log("Creando bebida...");
  }

}
