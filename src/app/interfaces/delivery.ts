import { ProductosPedido } from './productos-pedido';
import { Usuario } from './usuario';

export interface Pedido {
  id: number;
  created_at: string;
  id_usuario: string;
  direccion: string;
  cocina_listo: boolean;
  bar_listo: boolean;
  delivery_listo: boolean;
  entregado: boolean;
  pago: boolean;
  confirmacion_pago: boolean;
  productos: ProductosPedido;
  aprobacion_duenio: boolean | null;
  subtotal: number;
  tiempo: number;
  aprobacion_mozo: boolean | null;
  usuario?: Usuario;
}
