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
    path: 'registro-anonimo',
    loadComponent: () =>
      import('./pages/registro-anonimo/registro-anonimo.page').then(
        (m) => m.RegistroAnonimoPage
      ),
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
      {
        path: 'reservas',
        loadComponent: () =>
          import('./pages/admin/reservas/reservas.page').then(
            (m) => m.ReservasPage
          ),
      },
      {
        path: 'delvery',
        loadComponent: () =>
          import(
            './pages/admin/administrar-delivery/administrar-delivery.page'
          ).then((m) => m.AdministrarDeliveryPage),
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
        path: 'reservas',
        loadComponent: () =>
          import('./pages/reservas/reservas.page').then((m) => m.ReservasPage),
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
        path: 'perfil',
        loadComponent: () =>
          import('./pages/cliente/perfil/perfil.page').then(
            (m) => m.PerfilPage
          ),
      },
      {
        path: 'cuenta',
        loadComponent: () =>
          import('./pages/cliente/cuenta/cuenta.page').then(
            (m) => m.CuentaPage
          ),
      },
      {
        path: 'opiniones-graficos',
        loadComponent: () =>
          import(
            './pages/cliente/ver-graficos-encuesta/ver-graficos-encuesta.component'
          ).then((m) => m.VerGraficosEncuestaComponent),
      },
      {
        path: 'delivery',
        loadComponent: () =>
          import('./pages/cliente/delivery/delivery.page').then(
            (m) => m.DeliveryPage
          ),
      },
      {
        path: 'estado-delivery',
        loadComponent: () =>
          import(
            './pages/cliente/verpedido-delivery/verpedido-delivery.component'
          ).then((m) => m.VerpedidoDeliveryComponent),
      },
      {
        path: 'pago-delivery',
        loadComponent: () =>
          import('./pages/cliente/pago-delivery/pago-delivery.component').then(
            (m) => m.PagoDeliveryComponent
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
          import('./pages/mozo/pedidos/pedidos.page').then(
            (m) => m.PedidosMozoPage
          ),
      },
      {
        path: 'chats',
        loadComponent: () =>
          import('./pages/mozo/chat/chats.page').then((m) => m.ChatsMozoPage),
      },
      {
        path: 'chat/:id',
        loadComponent: () =>
          import('./pages/mozo/chat-individual/chat-individual.page').then(
            (m) => m.ChatMozoPage
          ),
      },
    ],
  },
  {
    path: 'delivery',
    loadComponent: () =>
      import('./pages/delivery/delivery.page').then((m) => m.DeliveryPage),
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./pages/delivery/inicio/inicio.page').then(
            (m) => m.InicioPage
          ),
      },
      {
        path: 'pedido',
        loadComponent: () =>
          import('./pages/delivery/pedido/pedido.component').then(
            (m) => m.PedidoComponent
          ),
      },
      {
        path: 'mapa-entrega',
        loadComponent: () =>
          import('./pages/delivery/mapa-entrega/mapa-entrega.component').then(
            (m) => m.MapaEntregaComponent
          ),
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./pages/delivery/chat/chat.component').then(
            (m) => m.ChatComponent
          ),
      },
      {
        path: 'pago',
        loadComponent: () =>
          import('./pages/delivery/pago/pago.component').then(
            (m) => m.ConfirmacionPagoPage
          ),
      },
    ],
  },
];
