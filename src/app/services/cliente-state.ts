import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type EstadoCliente =
  | 'inicio-sesion'
  | 'lista-espera'
  | 'mesa-asignada'
  | 'mesa-ocupada'
  | 'pedido-realizado'
  | 'pedido-confirmado'
  | 'pedido-entregado'
  | 'cuenta-pedida'
  | 'cuenta-pagada';

@Injectable({ providedIn: 'root' })
export class ClienteStateService {
  private estado$ = new BehaviorSubject<EstadoCliente>('inicio-sesion');
  private _puedeAplicarDescuento = true;
  private _puedeAgregarOpinion = true;

  getEstado() {
    return this.estado$.asObservable();
  }

  setEstado(estado: EstadoCliente) {
    this.estado$.next(estado);
  }

  leerEstado() {
    return this.estado$.getValue();
  }

  activarDescuento() {
    this._puedeAplicarDescuento = false;
  }

  puedeAplicarDescuento() {
    return this._puedeAplicarDescuento;
  }

  deshabilitarAgregarOpinion() {
    this._puedeAgregarOpinion = false;
  }

  puedeAgregarOpinion() {
    return this._puedeAgregarOpinion;
  }
}
