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
  },
  {
    path: 'cliente',
    loadComponent: () =>
      import('./pages/cliente/cliente.page').then((m) => m.ClientePage),
  },

  {
    path: 'bartender',
    loadComponent: () =>
      import('./pages/bartender/bartender.page').then((m) => m.BartenderPage),
  },
  {
    path: 'maitre',
    loadComponent: () =>
      import('./pages/maitre/maitre.page').then((m) => m.MaitrePage),
  },
  {
    path: 'cocinero',
    loadComponent: () =>
      import('./pages/cocinero/cocinero.page').then((m) => m.CocineroPage),
  },
  {
    path: 'opiniones',
    loadComponent: () => import('./pages/cliente/opiniones/opiniones.page').then( m => m.OpinionesPage)
  },
  {
    path: 'juegos',
    loadComponent: () => import('./pages/cliente/juegos/juegos.page').then( m => m.JuegosPage)
  },
  {
    path: 'ahorcado',
    loadComponent: () => import('./pages/cliente/juegos/ahorcado/ahorcado.page').then( m => m.AhorcadoPage)
  },
  {
    path: 'timer',
    loadComponent: () => import('./pages/cliente/juegos/timer/timer.page').then( m => m.TimerPage)
  },
  {
    path: 'mas-menos',
    loadComponent: () => import('./pages/cliente/juegos/mas-menos/mas-menos.page').then( m => m.MasMenosPage)
  },
  {
    path: 'perfil',
    loadComponent: () => import('./pages/cliente/perfil/perfil.page').then( m => m.PerfilPage)
  },
  {
    path: 'cliente-anonimo',
    loadComponent: () =>  import('./components/forms/cliente-anonimo/cliente-anonimo.component')
      .then(m => m.ClienteAnonimoComponent)
  },

];
