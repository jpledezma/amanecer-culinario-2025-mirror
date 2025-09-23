import { Component, inject, OnDestroy } from '@angular/core';
import { SpinnerComponent } from '../../spinner/spinner/spinner.component';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import { StorageService } from 'src/app/services/storage';

@Component({
  selector: 'app-agregar-cliente',
  templateUrl: './agregar-cliente.component.html',
  styleUrls: ['./agregar-cliente.component.scss'],
  imports: [SpinnerComponent],
})
export class AgregarClienteComponent implements OnDestroy {
  comunicacionService = inject(ComunicacionComponentesService);
  storageService = inject(StorageService);

  mostrarSpinner = false;

  constructor() {}

  ngOnDestroy(): void {}
}
