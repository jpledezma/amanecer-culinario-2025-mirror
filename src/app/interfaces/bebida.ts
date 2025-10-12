export interface Bebida {
  id?: number;
  created_at?: number;
  nombre: string;
  descripcion: string;
  tiempo_elaboracion: number;
  precio: number;
  url_fotos: string[];
}
