import { computed, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ComunicacionComponentesService {
  private FormEmpleadoAbierto = signal<boolean>(false);
  private FormBebidaAbierto = signal<boolean>(false);
  private FormPlatoAbierto = signal<boolean>(false);
  private FormClienteAbierto = signal<boolean>(false);
  private FormMesa = signal<boolean>(false);
  private ChatClienteAbierto = signal<boolean>(false);
  private FormVerMesaAbierto = signal<boolean>(false);
  private FormPagoMozoAbierto = signal<boolean>(false);
  private FormVerPedidos = signal<boolean>(false);
  private ChatClienteDeliveryAbierto = signal<boolean>(false);
  private ModalVerMapaAbierto = signal<boolean>(false);

  getFormEmpleadoAbierto = computed(() => this.FormEmpleadoAbierto());
  getFormBebidaAbierto = computed(() => this.FormBebidaAbierto());
  getFormPlatoAbierto = computed(() => this.FormPlatoAbierto());
  getFormClienteAbierto = computed(() => this.FormClienteAbierto());
  getFormMesa = computed(() => this.FormMesa());
  getChatClienteAbierto = computed(() => this.ChatClienteAbierto());
  getFormVerMesaAbierto = computed(() => this.FormVerMesaAbierto());
  getFormPagoMozoAbierto = computed(() => this.FormPagoMozoAbierto());
  getFormVerPedidos = computed(() => this.FormVerPedidos());
  getChatClienteDeliveryAbierto = computed(() =>
    this.ChatClienteDeliveryAbierto()
  );
  getModalVerMapaAbierto = computed(() => this.ModalVerMapaAbierto());

  setFormEmpleadoAbierto(valor: boolean) {
    this.FormEmpleadoAbierto.set(valor);
  }

  setFormBebidaAbierto(valor: boolean) {
    this.FormBebidaAbierto.set(valor);
  }

  setFormPlatoAbierto(valor: boolean) {
    this.FormPlatoAbierto.set(valor);
  }

  setFormClienteAbierto(valor: boolean) {
    this.FormClienteAbierto.set(valor);
  }

  setFormMesa(valor: boolean) {
    this.FormMesa.set(valor);
  }

  setChatClienteAbierto(valor: boolean) {
    this.ChatClienteAbierto.set(valor);
  }

  setFormVerMesaAbierto(valor: boolean) {
    this.FormVerMesaAbierto.set(valor);
  }

  setForMozoPagoAbierto(valor: boolean) {
    this.FormPagoMozoAbierto.set(valor);
  }
  setForMozoPedidos(valor: boolean) {
    this.FormVerPedidos.set(valor);
  }

  setChatClienteDeliveryAbierto(valor: boolean) {
    this.ChatClienteDeliveryAbierto.set(valor);
  }

  setModalVerMapaAbierto(valor: boolean) {
    this.ModalVerMapaAbierto.set(valor);
  }
}
