import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  ClienteStateService,
  EstadoCliente,
} from '../../../services/cliente-state';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
} from '@ionic/angular/standalone';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';

interface FlagsBotones {
  sumarseListaEspera: boolean;
  verOpiniones: boolean;
  escanearMesa: boolean;
  verMenu: boolean;
  verChatConsultas: boolean;
  verJuegos: boolean;
  verCuenta: boolean;
}

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonTitle,
    IonToolbar,
    IonHeader,
    CommonModule,
    SpinnerComponent,
  ],
})
export class InicioClientePage implements OnInit {
  router = inject(Router);
  db = inject(DbService);
  auth = inject(AuthService);
  ui = inject(UiService);
  clienteState = inject(ClienteStateService);
  comunicacionService = inject(ComunicacionComponentesService);

  mostrarSpinner = false;
  botones: FlagsBotones;
  estadoCliente: EstadoCliente = 'inicio-sesion';

  constructor() {
    this.botones = {
      sumarseListaEspera: false,
      verOpiniones: false,
      escanearMesa: false,
      verMenu: false,
      verChatConsultas: false,
      verJuegos: false,
      verCuenta: false,
    };

    this.clienteState.getEstado().subscribe((estado) => {
      this.estadoCliente = estado;
      switch (estado) {
        case 'inicio-sesion':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: false,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verJuegos: false,
            verCuenta: false,
          };
          break;

        case 'lista-espera':
          this.botones = {
            sumarseListaEspera: true,
            verOpiniones: true,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verJuegos: false,
            verCuenta: false,
          };
          break;

        case 'mesa-asignada':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: false,
            verChatConsultas: false,
            verJuegos: false,
            verCuenta: false,
          };
          break;

        case 'mesa-ocupada':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: true,
            verChatConsultas: true,
            verJuegos: false,
            verCuenta: false,
          };
          break;

        case 'pedido-realizado':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: true,
            verChatConsultas: true,
            verJuegos: true,
            verCuenta: false,
          };
          break;

        case 'pedido-entregado':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: true,
            verChatConsultas: true,
            verJuegos: true,
            verCuenta: true,
          };
          break;
      }
    });
  }

  async ngOnInit() {
    this.mostrarSpinner = true;
    const enListaEspera = await this.comprobarEstadoListaEspera();
    if (enListaEspera) {
      this.clienteState.setEstado('lista-espera');
      this.mostrarSpinner = false;
      return;
    }

    const { mesaAsignada, mesaOcupada } = await this.comprobarMesaAsignada();
    if (mesaOcupada) {
      this.clienteState.setEstado('mesa-ocupada');
    } else if (mesaAsignada) {
      this.clienteState.setEstado('mesa-asignada');
      this.mostrarSpinner = false;
      return;
    } else {
      this.clienteState.setEstado('inicio-sesion');
      this.mostrarSpinner = false;
      return;
    }

    //comprobar el pedido
  }

  get vistaPrevia(): boolean {
    let sinAccion = true;
    for (const flag of Object.values(this.botones)) {
      if (flag === true) {
        sinAccion = false;
        break;
      }
    }

    return sinAccion;
  }

  // Comprobar estados
  async comprobarEstadoListaEspera(): Promise<boolean> {
    this.mostrarSpinner = true;
    const { data, error } = await this.db.traerListaEspera();
    this.mostrarSpinner = false;

    let existe = false;

    if (error || data === null) {
      console.log('ERROR');
      console.log(error);
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return existe;
    }

    for (const usuario of data) {
      if (usuario.usuario_id === this.auth.userDB()?.id) {
        existe = true;
        break;
      }
    }

    return existe;
  }

  async comprobarMesaAsignada(): Promise<{
    mesaAsignada: boolean;
    mesaOcupada: boolean;
  }> {
    const { data: mesa, error } = await this.db.verificarMesaAsignadaPorId(
      this.auth.userDB()?.id || ''
    );

    if (error) {
      console.log('ERROR');
      console.log(error);
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return { mesaAsignada: false, mesaOcupada: false };
    }

    if (!mesa) {
      return { mesaAsignada: false, mesaOcupada: false };
    }

    if (mesa.ocupada) {
      return { mesaAsignada: true, mesaOcupada: true };
    }

    return { mesaAsignada: true, mesaOcupada: false };
  }

  // Acciones
  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  async escanearInicio() {
    this.clienteState.setEstado('lista-espera');
  }

  async sumarseListaEspera() {
    this.mostrarSpinner = true;
    const error = await this.db.agregarListaEspera(
      this.auth.userDB()?.id || ''
    );
    this.mostrarSpinner = false;

    // 23505: ya existe en la tabla
    if (error) {
      if (error.code === '23505') {
        this.ui.mostrarToast(
          'Ya está en la lista de espera. En breve le asignarán una mesa'
        );
      } else {
        console.log('ERROR');
        console.log(error);

        this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      }
      return;
    }

    this.ui.mostrarToast('Se sumó a la lista de espera', 'exito');
  }

  escanearMesa() {
    switch (this.estadoCliente) {
      case 'mesa-asignada':
        this.clienteState.setEstado('mesa-ocupada');
        break;

      case 'mesa-ocupada':
        this.ui.mostrarToast('No se realizó ningún pedido');
        break;

      case 'pedido-realizado':
        this.ui.mostrarToast('El pedido está en espera');
        setTimeout(() => {
          this.clienteState.setEstado('pedido-entregado');
        }, 3000);
        break;

      case 'pedido-entregado':
        this.ui.mostrarToast('El pedido fue entregado', 'exito');
        break;
      default:
        break;
    }
  }

  hacerPedido() {
    this.clienteState.setEstado('pedido-realizado');
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }
}
