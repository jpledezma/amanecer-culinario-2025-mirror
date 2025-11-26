import { PedidoDelivery } from './pedido-delivery';
import { Usuario } from './usuario';

export interface MensajeChat {
  id: number;
  created_at: string;
  id_usuario: string;
  id_pedido?: string;
  respuesta_id_cliente: string;
  mensaje: string;
  respondido: boolean;
  usuario: Usuario | any;
  pedido?: PedidoDelivery | any;
}
