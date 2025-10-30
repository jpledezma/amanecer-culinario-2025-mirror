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
  IonIcon,
  IonRefresher,
  IonRefresherContent,
  IonButton,
} from '@ionic/angular/standalone';
import { RefresherCustomEvent } from '@ionic/core';
import { addIcons } from 'ionicons';
import { qrCode } from 'ionicons/icons';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { ScanService } from 'src/app/services/scan';
import { Pedido } from 'src/app/interfaces/pedido';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';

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
    IonButton,
    IonRefresherContent,
    IonRefresher,
    IonContent,
    IonTitle,
    IonToolbar,
    IonHeader,
    IonIcon,
    CommonModule,
    SpinnerComponent,
  ],
})
export class InicioClientePage implements OnInit {
  router = inject(Router);
  db = inject(DbService);
  auth = inject(AuthService);
  ui = inject(UiService);
  scan = inject(ScanService);
  clienteState = inject(ClienteStateService);
  comunicacionService = inject(ComunicacionComponentesService);
  pushNotifications = inject(PushNotificationsService);
  perfilActual = {};
  puedeReservar = false;

  mostrarSpinner = false;
  verDelivery: boolean;
  botones: FlagsBotones;
  estadoCliente: EstadoCliente = 'inicio-sesion';

  constructor() {
    addIcons({ qrCode });
    this.botones = {
      sumarseListaEspera: false,
      verOpiniones: false,
      escanearMesa: false,
      verMenu: false,
      verChatConsultas: false,
      verJuegos: false,
      verCuenta: false,
    };
    this.verDelivery = false;

    this.clienteState.getEstado().subscribe((estado) => {
      this.estadoCliente = estado;
      if (
        this.auth.userDB() != null &&
        estado !== 'inicio-sesion' &&
        estado !== 'lista-espera'
      ) {
        this.verDelivery = true;
      }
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
            verJuegos: false,
            verCuenta: false,
          };
          break;

        case 'pedido-confirmado':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: false,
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
            verMenu: false,
            verChatConsultas: true,
            verJuegos: true,
            verCuenta: false,
          };
          break;

        case 'cuenta-pedida':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: false,
            verChatConsultas: true,
            verJuegos: true,
            verCuenta: true,
          };
          break;

        case 'cuenta-pagada':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: false,
            verChatConsultas: true,
            verJuegos: false,
            verCuenta: true,
          };
          break;
      }
    });
  }

  async ngOnInit() {
    await this.validarPoderReservar();
    this.mostrarSpinner = true;
    await this.comprobarEstado();
    this.mostrarSpinner = false;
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

  async recargarPagina(event: RefresherCustomEvent) {
    this.mostrarSpinner = true;
    await this.comprobarEstado();
    this.mostrarSpinner = false;
    event.target.complete();
  }

  // Comprobar estados
  async comprobarEstado() {
    const enListaEspera = await this.comprobarEstadoListaEspera();
    if (enListaEspera) {
      this.clienteState.setEstado('lista-espera');
      return;
    }

    const { mesaAsignada, mesaOcupada } = await this.comprobarMesaAsignada();
    if (mesaOcupada) {
      this.clienteState.setEstado('mesa-ocupada');
    } else if (mesaAsignada) {
      this.clienteState.setEstado('mesa-asignada');
      return;
    } else {
      this.clienteState.setEstado('inicio-sesion');
      return;
    }

    const { pedidoRealizado, pedidoConfirmado, pedidoEntregado, pedidoPago } =
      await this.comprobarPedido();

    if (pedidoPago) {
      this.clienteState.setEstado('cuenta-pagada');
    } else if (pedidoEntregado) {
      this.clienteState.setEstado('pedido-entregado');
    } else if (pedidoConfirmado) {
      this.clienteState.setEstado('pedido-confirmado');
    } else if (pedidoRealizado) {
      this.clienteState.setEstado('pedido-realizado');
    } else {
      this.clienteState.setEstado('mesa-ocupada');
    }
  }

  async comprobarEstadoListaEspera(): Promise<boolean> {
    this.mostrarSpinner = true;
    const { data, error } = await this.db.traerListaEspera();
    this.mostrarSpinner = false;

    let existe = false;

    if (error || data === null) {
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
    const { data: mesa, error } = await this.db.buscarMesaAsignada(
      this.auth.userDB()?.id || ''
    );

    if (error) {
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

  async comprobarPedido() {
    const pedido = {
      pedidoRealizado: false,
      pedidoConfirmado: false,
      pedidoEntregado: false,
      pedidoPago: false,
    };

    const { data, error } = await this.db.traerPedidosUsuario(
      this.auth.userDB()?.id || ''
    );

    if (error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return pedido;
    }

    const pedidosUsuario = data as Pedido[];
    const pedidoActual = pedidosUsuario.find(
      (pedido) => pedido.pago_confirmacion == false
    );
    if (!pedidoActual) {
      return pedido;
    }

    pedido.pedidoRealizado = true;
    pedido.pedidoConfirmado = pedidoActual.aprobacion_mozo ?? false;
    pedido.pedidoEntregado = pedidoActual.entregado;
    pedido.pedidoPago = pedidoActual.pago;

    return pedido;
  }

  // Acciones
  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  async escanearInicio() {
    const escaneo = await this.scan.escanearQR();
    if (!escaneo) return;
    if (escaneo !== 'Amanecer Culinario - Ingreso') {
      this.ui.mostrarToast('QR inválido', 'error');
      return;
    }

    this.ui.mostrarToast('Bienvenido a Amanecer Culinario', 'exito');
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
        this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      }
      return;
    }

    this.ui.mostrarToast('Se sumó a la lista de espera', 'exito');
    this.enviarNotificacionMaitre();
  }

  async escanearMesa() {
    const idMesa = await this.validarMesaAsignada();
    if (idMesa == null) {
      return;
    }

    switch (this.estadoCliente) {
      case 'mesa-asignada':
        this.ocuparMesa(idMesa);
        break;

      case 'mesa-ocupada':
        this.ui.mostrarToast('No se realizó ningún pedido');
        break;

      case 'pedido-realizado':
        this.navegar('/cliente/pedido');
        break;

      case 'pedido-confirmado':
        this.navegar('/cliente/pedido');
        break;

      case 'pedido-entregado':
        this.navegar('/cliente/pedido');
        break;

      case 'cuenta-pedida':
        this.navegar('/cliente/pedido');
        break;

      case 'cuenta-pagada':
        this.navegar('/cliente/cuenta');
        break;

      default:
        break;
    }
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }

  async validarMesaAsignada(): Promise<number | null> {
    this.mostrarSpinner = true;
    const [lecturaQR, { data, error }] = await Promise.all([
      this.scan.escanearQR(),
      this.db.buscarMesaAsignada(this.auth.userDB()?.id || ''),
    ]);
    this.mostrarSpinner = false;

    if (!lecturaQR) {
      return null;
    }

    if (!data || error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return null;
    }

    const mesaDb = data;
    const [nombreRestaurante, idMesaEscaneada, numeroMesaEscaneada] =
      lecturaQR.split('&');

    if (
      mesaDb.id !== +idMesaEscaneada ||
      mesaDb.numero !== +numeroMesaEscaneada
    ) {
      this.ui.mostrarToast(
        `Ésta no es tu mesa asignada.\nTu mesa es la número ${mesaDb.numero}`,
        'error'
      );
      return null;
    }

    return mesaDb.id;
  }

  async ocuparMesa(idMesa: number) {
    this.mostrarSpinner = true;
    const errorOcuparMesa = await this.db.ocuparMesa(idMesa);
    this.mostrarSpinner = false;

    if (errorOcuparMesa) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }
    this.clienteState.setEstado('mesa-ocupada');
    this.ui.mostrarToast('Mesa ocupada con éxito', 'exito');
  }

  async enviarNotificacionMaitre() {
    const { data, error } = await this.db.buscarTokenMaitre();
    if (error || !data) {
      return;
    }

    this.pushNotifications.enviarNotificacion({
      tokenDispositivo: data.token_push,
      titulo: 'Nuevo cliente en la lista de espera',
      cuerpo: `El cliente ${this.auth.userDB()?.nombre} ${
        this.auth.userDB()?.apellido
      } se sumó a la lista de espera`,
      data: { tipo: TipoNotificacion.ClienteEnListaEspera },
    });
  }

  async validarPoderReservar() {
    const perfil = (await this.auth.obtenerValorPerfil())?.toLowerCase().trim();
    this.puedeReservar = perfil === 'cliente_registrado';
  }
}
