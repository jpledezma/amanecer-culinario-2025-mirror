export interface ProductosPedido {
  bar: {
    id: number;
    nombre: string;
    cantidad: number;
  }[];
  cocina: {
    id: number;
    nombre: string;
    cantidad: number;
  }[];
}
