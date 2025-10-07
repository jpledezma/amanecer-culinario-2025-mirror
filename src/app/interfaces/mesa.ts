export interface Mesa {
  id?: number;
  numero: number;
  tipo: string;
  cantComensales: number;
  url_fotos: string;
  usuarioAsignado: string | null;
}
