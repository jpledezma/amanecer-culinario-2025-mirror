import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PedidoDelivery } from '../interfaces/pedido-delivery';

export type EstadoCliente =
  | 'inicio-sesion'
  | 'lista-espera'
  | 'mesa-asignada'
  | 'mesa-ocupada'
  | 'pedido-realizado'
  | 'pedido-confirmado'
  | 'pedido-entregado'
  | 'pedido-delivery-realizado'
  | 'pedido-delivery-confirmado'
  | 'pedido-delivery-en-camino'
  | 'pedido-delivery-entregado'
  | 'cuenta-pedida'
  | 'cuenta-delivery-pagada'
  | 'cuenta-pagada';

@Injectable({ providedIn: 'root' })
export class ClienteStateService {
  private estado$ = new BehaviorSubject<EstadoCliente>('inicio-sesion');
  private _puedeAplicarDescuento = true;
  private _puedeAgregarOpinion = true;
  private pedido?: PedidoDelivery;

  getEstado() {
    return this.estado$.asObservable();
  }

  setEstado(estado: EstadoCliente) {
    this.estado$.next(estado);
  }

  getPedido() {
    return this.pedido;
  }

  setPedido(pedido: PedidoDelivery) {
    this.pedido = pedido;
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
