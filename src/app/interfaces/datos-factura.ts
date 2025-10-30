export interface DatosFactura {
  idPedido: number;
  cliente: {
    nombre: string;
    dni?: number;
  };
  productos: {
    nombre: string;
    cantidad: number;
    precio: number;
  }[];
  descuento: number;
  propina: number;
  total: number;
}
