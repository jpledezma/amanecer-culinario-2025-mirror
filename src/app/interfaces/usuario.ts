export interface Usuario {
  id: string;
  created_at: string;
  nombre: string;
  apellido: string;
  email: string;
  edad: number;
  dni: number;
  perfil: string;
  aprobado: boolean | null;
  url_foto: string;
  token_push: string | null;
  cuil: number | null;
  mesa: number | null;
}
