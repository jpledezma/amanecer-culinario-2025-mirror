import { ProductosPedido } from './productos-pedido';
import { Usuario } from './usuario';

export interface PedidoDelivery {
  id: number;
  created_at: string;
  id_usuario: string;
  direccion: {
    calle: string;
    numero: number;
    latitud: number;
    longitud: number;
  };
  aprobado: boolean;
  cocina_listo: boolean;
  bar_listo: boolean;
  delivery_listo: boolean;
  entregado: boolean;
  pago: boolean;
  pago_confirmacion: boolean;
  subtotal: number;
  propina: number;
  descuento: number;
  productos: ProductosPedido;
  tiempo: number;
  usuario: Usuario;
  distancia?: number;
}
