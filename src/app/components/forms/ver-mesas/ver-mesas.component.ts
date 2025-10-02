import { Component, inject, OnInit } from '@angular/core';
import { IonHeader } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-ver-mesas',
  templateUrl: './ver-mesas.component.html',
  styleUrls: ['./ver-mesas.component.scss'],
  standalone: true,
  imports: [IonHeader, IonicModule],
})
export class VerMesasComponent implements OnInit {
  comunicacionService = inject(ComunicacionComponentesService);
  constructor() {}

  ngOnInit() {}
}
