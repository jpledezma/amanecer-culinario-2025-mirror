import { Component, output } from '@angular/core';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';

@Component({
  selector: 'app-agregar-cliente',
  templateUrl: './agregar-cliente.component.html',
  styleUrls: ['./agregar-cliente.component.scss'],
  imports: [SpinnerComponent],
})
export class AgregarClienteComponent {
  cerrarForm = output<void>();
  mostrarSpinner = false;

  constructor() {}
}
