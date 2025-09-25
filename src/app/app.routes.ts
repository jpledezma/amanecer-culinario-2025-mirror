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
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin.page').then((m) => m.AdminPage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/admin/inicio/inicio.page').then(
            (m) => m.InicioAdminPage
          ),
      },
      {
        path: 'clientes',
        loadComponent: () =>
          import('./pages/admin/clientes/clientes.page').then(
            (m) => m.ClientesPage
          ),
      },
    ],
  },
  {
    path: 'bartender',
    loadComponent: () =>
      import('./pages/bartender/bartender.page').then((m) => m.BartenderPage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/bartender/inicio/inicio.page').then(
            (m) => m.InicioBartenderPage
          ),
      },
    ],
  },
  {
    path: 'cliente',
    loadComponent: () =>
      import('./pages/cliente/cliente.page').then((m) => m.ClientePage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/cliente/inicio/inicio.page').then(
            (m) => m.InicioClientePage
          ),
      },
      {
        path: 'opiniones',
        loadComponent: () =>
          import('./pages/cliente/opiniones/opiniones.page').then(
            (m) => m.OpinionesPage
          ),
      },
      {
        path: 'juegos',
        loadComponent: () =>
          import('./pages/cliente/juegos/juegos.page').then(
            (m) => m.JuegosPage
          ),
      },
    ],
  },
  {
    path: 'cocinero',
    loadComponent: () =>
      import('./pages/cocinero/cocinero.page').then((m) => m.CocineroPage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/cocinero/inicio/inicio.page').then(
            (m) => m.InicioCocineroPage
          ),
      },
    ],
  },
  {
    path: 'maitre',
    loadComponent: () =>
      import('./pages/maitre/maitre.page').then((m) => m.MaitrePage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/maitre/inicio/inicio.page').then(
            (m) => m.InicioMaitrePage
          ),
      },
    ],
  },
];
