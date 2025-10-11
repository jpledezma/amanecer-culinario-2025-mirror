import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type EstadoCliente =
  | 'inicio-sesion'
  | 'ingreso-previo'
  | 'opciones-previas'
  | 'lista-espera'
  | 'mesa-asignada'
  | 'pedido-realizado'
  | 'pedido-entregado';

@Injectable({ providedIn: 'root' })
export class ClienteStateService {
  private estado$ = new BehaviorSubject<EstadoCliente>('inicio-sesion');

  getEstado() {
    return this.estado$.asObservable();
  }

  setEstado(estado: EstadoCliente) {
    this.estado$.next(estado);
  }
}
