import { ProductosPedido } from './productos-pedido';
import { Usuario } from './usuario';

export interface Delivery {
  id: number;
  created_at: string; // timestamp
  id_usuario: string; // UUID del usuario relacionado
  direccion: {
    calle: string;
    latitud: number;
    longitud: number;
  };
  aprobado: boolean;
  cocina_listo: boolean;
  bar_listo: boolean;
  delivery_listo: boolean;
  entregado: boolean;
  pago: boolean;
  confirmacion_pago: boolean;
  subtotal: number;
  productos: ProductosPedido;
  tiempo: number;
}
