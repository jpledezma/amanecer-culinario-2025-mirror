import {
  Component,
  inject,
  NgZone,
  ChangeDetectorRef,
  OnInit,
} from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
})
export class HomePage {
  auth = inject(AuthService);

  cerrarSesion() {
    this.auth.cerrarSesion();
  }
}
