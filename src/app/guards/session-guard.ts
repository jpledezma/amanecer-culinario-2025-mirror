import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { DbService } from '../services/db';

export const sessionGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const dbService = inject(DbService);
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
    const idUsuarioAnonimo = localStorage.getItem('id_usuario_anonimo');
    const { data: usuarioAnonimo } = await dbService.buscarUsuario(
      idUsuarioAnonimo || ''
    );
    if (usuarioAnonimo) {
      authService.userDB.set(usuarioAnonimo);
    } else {
      router.navigateByUrl('login');
      return false;
    }
  }

  const perfil = authService.userDB()!.perfil;
  router.navigateByUrl(routes[perfil]);
  return false;
};
