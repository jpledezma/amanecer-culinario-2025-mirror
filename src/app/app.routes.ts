import { Routes } from '@angular/router';
import { sessionGuard } from './guards/session-guard';
import { HomePage } from './pages/home/home.page';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    canActivate: [sessionGuard],
    component: HomePage,
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/registro/registro.page').then((m) => m.RegistroPage),
  },
  {
    path: 'inicio',
    loadComponent: () =>
      import('./pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  {
    path: 'duenio',
    loadComponent: () =>
      import('./pages/duenio/duenio.page').then((m) => m.DuenioPage),
  },
  {
    path: 'cliente',
    loadComponent: () =>
      import('./pages/cliente/cliente.page').then((m) => m.ClientePage),
  },

  {
    path: 'BarTender',
    loadComponent: () =>
      import('./pages/bar-tender/bar-tender.component').then(
        (m) => m.BarTenderComponent
      ),
  },
  {
    path: 'Maitre',
    loadComponent: () =>
      import('./pages/maitre/maitre.component').then((m) => m.MaitreComponent),
  },
  {
    path: 'cocinero',
    loadComponent: () =>
      import('./pages/cocinero/cocinero.page').then((m) => m.CocineroPage),
  },
];
