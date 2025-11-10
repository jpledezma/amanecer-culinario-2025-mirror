import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const sessionGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const routes: Record<string, string> = {
    dueño: 'admin',
    supervisor: 'admin',
    bartender: 'bartender',
    maitre: 'maitre',
    cocinero: 'cocinero',
    cliente_registrado: 'cliente',
    cliente_anonimo: 'cliente',
    mozo: 'mozo',
    delivery: 'delivery',
  };

  const session = await authService.checkSession();
  if (!session) {
    let existeClienteAnonimo;
    try {
      const usuarioStr = localStorage.getItem('usuario_anonimo');
      const usuario = JSON.parse(usuarioStr!);
      if (usuario) {
        authService.userDB.set(usuario);
        existeClienteAnonimo = true;
      } else {
        existeClienteAnonimo = false;
      }
    } catch (error) {
      existeClienteAnonimo = false;
    }
    if (!existeClienteAnonimo) {
      router.navigateByUrl('login');
    }
    router.navigateByUrl('login');
  }

  const userDB = authService.userDB();
  const perfil = userDB!.perfil;

  router.navigateByUrl(routes[perfil]);
  return false;
};
