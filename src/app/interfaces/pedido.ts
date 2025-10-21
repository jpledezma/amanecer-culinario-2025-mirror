import { ProductosPedido } from './productos-pedido';
import { Usuario } from './usuario';

export interface Pedido {
  id: number;
  usuario_id: string;
  created_at: string;
  cocina_listo: boolean;
  bar_listo: boolean;
  aprobacion_mozo: boolean | null;
  entregado: boolean;
  subtotal: number;
  descuento: number;
  propina: number;
  pago: boolean;
  pago_confirmacion: boolean;
  productos: ProductosPedido;
  usuario?: Usuario;
}
