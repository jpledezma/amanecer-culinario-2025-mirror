import { Usuario } from './usuario';

export interface Reserva {
  id: number;
  created_at: string;
  fecha: string;
  cant_comensales: number;
  id_usuario: string;
  usuario: Usuario;
  confirmada: boolean | null;
  id_mesa: number | null;
}
