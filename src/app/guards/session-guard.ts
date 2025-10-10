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
    clienteR: 'cliente/ingreso-previo',
    mozo: 'mozo',
  };

  const session = await authService.checkSession();
  if (!session) {
    router.navigateByUrl('login');
  }

  const userDB = authService.userDB();
  // console.log(userDB);
  const perfil = userDB!.perfil;

  router.navigateByUrl(routes[perfil]);
  return false;
};
