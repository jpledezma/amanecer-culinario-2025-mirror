export interface Mesa {
  id?: number;
  numero: number;
  tipo: string;
  cantidad_comensales: number;
  url_foto: string;
  usuario_asignado: string | null;
  ocupada: boolean;
  fecha_reserva: string | null;
  id_cliente_reserva: number | null;
}
