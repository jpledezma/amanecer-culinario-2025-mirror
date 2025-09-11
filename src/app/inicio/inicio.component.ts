// inicio.component.ts
import { Component , OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-inicio',
  standalone: true,  // importante
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.scss'],
  imports: [CommonModule, IonicModule]
})
export class InicioComponent  implements OnInit {

  constructor() { }

  ngOnInit() {}

  

}
