import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { AuthService } from 'src/app/services/auth';
import { AgregarBebidaComponent } from 'src/app/components/forms/agregar-bebida/agregar-bebida.component';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-bartender',
  templateUrl: './bartender.page.html',
  styleUrls: ['./bartender.page.scss'],
  imports: [CommonModule, IonicModule, AgregarBebidaComponent],
})
export class BartenderPage {
  authService = inject(AuthService);
  router = inject(Router);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {
    addIcons({ closeOutline });
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  abrirFormBebida() {
    this.comunicacionService.setFormBebidaAbierto(true);
  }

  cerrarFormBebida() {
    this.comunicacionService.setFormBebidaAbierto(false);
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
  }
}
