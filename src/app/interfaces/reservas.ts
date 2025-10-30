export interface Reservas {
  id: number;
  created_at: string;
  id_usuario: string | null;
  fecha: Date;
  confirmada: boolean | null;
  id_mesa: number;
  cant_comensales: number;
}
