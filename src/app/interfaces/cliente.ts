export interface Cliente {
  created_at: string;
  nombre: string;
  apellido: string;
  dni: number;
  email: string;
  edad: number;
  aprobado: boolean | null;
  url_foto: string;
  mesa: number | null;
}
