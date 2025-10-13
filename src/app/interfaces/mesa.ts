export interface Mesa {
  id?: number;
  numero: number;
  tipo: string;
  cantComensales: number;
  url_fotos: string;
  usuario_asignado: string | null;
  ocupada: boolean;
}
