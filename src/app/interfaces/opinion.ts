export interface Opinion {
  id: string;
  created_at: string;
  nombre: string;
  apellido: string;
  opinion: string;
  estrellas: number;
  puntuaciones: Record<string, number>;
}
