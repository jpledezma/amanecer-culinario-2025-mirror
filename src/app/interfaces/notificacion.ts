import { TipoNotificacion } from '../enums/tipo-notificacion';

export interface Notificacion {
  tokenDispositivo: string;
  titulo: string;
  cuerpo: string;
  data?: { tipo: TipoNotificacion } | Record<string, unknown>;
}
