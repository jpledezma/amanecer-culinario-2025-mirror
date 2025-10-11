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
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./pages/bartender/pedidos/pedidos.page').then(
            (m) => m.PedidosBarPage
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
        path: 'menu',
        loadComponent: () =>
          import('./pages/cliente/menu/menu.page').then((m) => m.MenuPage),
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
      {
        path: 'ahorcado',
        loadComponent: () =>
          import('./pages/cliente/juegos/ahorcado/ahorcado.page').then(
            (m) => m.AhorcadoPage
          ),
      },
      {
        path: 'timer',
        loadComponent: () =>
          import('./pages/cliente/juegos/timer/timer.page').then(
            (m) => m.TimerPage
          ),
      },
      {
        path: 'mas-menos',
        loadComponent: () =>
          import('./pages/cliente/juegos/mas-menos/mas-menos.page').then(
            (m) => m.MasMenosPage
          ),
      },
      {
        path: 'pedido',
        loadComponent: () =>
          import('./pages/cliente/pedido/pedido.page').then(
            (m) => m.PedidoPage
          ),
      },
      {
        path: 'ingreso-previo',
        loadComponent: () =>
          import('./pages/cliente/ingreso-previo/ingreso-previo.page').then(
            (m) => m.IngresoPrevioPage
          ),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./pages/cliente/perfil/perfil.page').then(
            (m) => m.PerfilPage
          ),
      },
      {
        path: 'asignar-mesas',
        loadComponent: () =>
          import('./pages/cliente/asignar-mesas/asignar-mesas.component').then(
            (m) => m.AsignarMesasPage
          ),
      },
      {
        path: 'pedir-cuenta',
        loadComponent: () =>
          import('./pages/cliente/pedir-cuenta/pedir-cuenta.component').then(
            (m) => m.PedirCuentaComponent
          ),
      },
      {
        path: 'escanear-codigo',
        loadComponent: () =>
          import(
            './pages/cliente/escanear-codigo/escanear-codigo.component'
          ).then((m) => m.EscanearCodigoComponent),
      },
      {
        path: 'cuenta',
        loadComponent: () =>
          import('./pages/cliente/cuenta/cuenta.page').then(
            (m) => m.CuentaPage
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
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./pages/cocinero/pedidos/pedidos.page').then(
            (m) => m.PedidosCocinaPage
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
      {
        path: 'lista-espera',
        loadComponent: () =>
          import('./pages/maitre/lista-espera/lista-espera.page').then(
            (m) => m.ListaEsperaComponent
          ),
      },
      {
        path: 'asignarMesa',
        loadComponent: () =>
          import('./pages/maitre/asignar-mesa/asignar-mesa.component').then(
            (m) => m.AsignarMesaComponent
          ),
      },
    ],
  },
  {
    path: 'mozo',
    loadComponent: () =>
      import('./pages/mozo/mozo.page').then((m) => m.MozoPage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/mozo/inicio/inicio.page').then(
            (m) => m.InicioMozoPage
          ),
      },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./pages/mozo/ver-pedidos/ver-pedidos.component').then(
            (m) => m.VerPedidosComponent
          ),
      },
      {
        path: 'pagos',
        loadComponent: () =>
          import('./pages/mozo/pago-mozo/pago-mozo.component').then(
            (m) => m.PagoMozoComponent
          ),
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./pages/mozo/chat/chat.page').then((m) => m.ChatMozoPage),
      },
    ],
  },
  {
    path: 'cliente-anonimo',
    loadComponent: () =>
      import(
        './components/forms/cliente-anonimo/cliente-anonimo.component'
      ).then((m) => m.ClienteAnonimoComponent),
  },
  {
    path: 'mozo',
    loadComponent: () =>
      import('../app/pages/mozo/mozo.component').then((m) => m.MozoPage),
  },
];
