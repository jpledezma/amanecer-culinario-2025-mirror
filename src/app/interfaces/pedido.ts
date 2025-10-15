import { ProductosPedido } from './productos-pedido';

export interface Pedido {
  id: number;
  usuario_id: string;
  created_at: string;
  cocina_listo: boolean;
  bar_listo: boolean;
  aprobacion_mozo: boolean;
  entregado: boolean;
  subtotal: number;
  descuento: number;
  pago: boolean;
  productos: ProductosPedido;
}
