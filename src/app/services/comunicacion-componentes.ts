import { computed, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ComunicacionComponentesService {
  private FormEmpleadoAbierto = signal<boolean>(false);

  getFormEmpleadoAbierto = computed(() => this.FormEmpleadoAbierto());

  setFormEmpleadoAbierto(valor: boolean) {
    this.FormEmpleadoAbierto.set(valor);
  }
}
