import { HomePage } from '../app/home/home.page';
import { InicioComponent } from './inicio/inicio.component';
import { LoginComponent } from './login/login.component';
import { RegistroComponent } from './registro/registro.component';
import { Routes } from '@angular/router';




export const routes: Routes = [
  
  { path: '', component: InicioComponent, pathMatch: 'full' },
  { path: 'home', component: HomePage },
  { path: 'login', component: LoginComponent },
  { path: 'inicio', component: InicioComponent },
  { path: 'registro', component: RegistroComponent },
];
