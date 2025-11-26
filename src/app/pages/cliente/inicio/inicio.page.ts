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
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';
import { RefresherCustomEvent } from '@ionic/core';
import { SpinnerComponent } from 'src/app/components/spinner/spinner/spinner.component';
import { UiService } from 'src/app/services/ui';
import { ScanService } from 'src/app/services/scan';
import { Pedido } from 'src/app/interfaces/pedido';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DeliveryService } from 'src/app/services/db/delivery';

interface FlagsBotones {
  sumarseListaEspera: boolean;
  verOpiniones: boolean;
  escanearMesa: boolean;
  verMenu: boolean;
  verChatConsultas: boolean;
  verChatConsultasDelivery: boolean;
  verPedidoDelivery: boolean;
  verJuegos: boolean;
  verCuenta: boolean;
}

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonRefresher,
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
  delivery = inject(DeliveryService);
  auth = inject(AuthService);
  ui = inject(UiService);
  scan = inject(ScanService);
  clienteState = inject(ClienteStateService);
  comunicacionService = inject(ComunicacionComponentesService);
  pushNotifications = inject(PushNotificationsService);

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
      verChatConsultasDelivery: false,
      verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
            verJuegos: true,
            verCuenta: false,
          };
          break;

        case 'pedido-delivery-realizado':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verChatConsultasDelivery: false,
            verPedidoDelivery: true,
            verJuegos: false,
            verCuenta: false,
          };
          break;

        case 'pedido-delivery-confirmado':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verChatConsultasDelivery: false,
            verPedidoDelivery: true,
            verJuegos: true,
            verCuenta: false,
          };
          break;

        case 'pedido-delivery-en-camino':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verChatConsultasDelivery: true,
            verPedidoDelivery: true,
            verJuegos: true,
            verCuenta: false,
          };
          break;

        case 'pedido-delivery-entregado':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verChatConsultasDelivery: false,
            verPedidoDelivery: true,
            verJuegos: false,
            verCuenta: true,
          };
          break;

        case 'cuenta-pedida':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: true,
            verMenu: false,
            verChatConsultas: true,
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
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
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
            verJuegos: false,
            verCuenta: true,
          };
          break;

        case 'cuenta-delivery-pagada':
          this.botones = {
            sumarseListaEspera: false,
            verOpiniones: true,
            escanearMesa: false,
            verMenu: false,
            verChatConsultas: false,
            verChatConsultasDelivery: false,
            verPedidoDelivery: false,
            verJuegos: false,
            verCuenta: true,
          };
          break;
      }
    });
  }

  async ngOnInit() {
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
    const { data: usuario } = await this.db.buscarUsuario(
      this.auth.userDB()?.id || ''
    );
    if (usuario) {
      this.auth.userDB.set(usuario);
    }
    await this.comprobarEstado();
    this.mostrarSpinner = false;
    event.target.complete();
  }

  // ==================== Comprobar estados ====================
  async comprobarEstado() {
    const pedidoDelivery = await this.comprobarDelivery();
    if (pedidoDelivery.pago) {
      this.clienteState.setEstado('cuenta-delivery-pagada');
      return;
    } else if (pedidoDelivery.entregado) {
      this.clienteState.setEstado('pedido-delivery-entregado');
      return;
    } else if (pedidoDelivery.enCamino) {
      this.clienteState.setEstado('pedido-delivery-en-camino');
      return;
    } else if (pedidoDelivery.aprobado) {
      this.clienteState.setEstado('pedido-delivery-confirmado');
      return;
    } else if (pedidoDelivery.realizado) {
      this.clienteState.setEstado('pedido-delivery-realizado');
      return;
    }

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

  async comprobarDelivery() {
    const pedidoDelivery = {
      realizado: false,
      aprobado: false,
      enCamino: false,
      entregado: false,
      pago: false,
    };

    const { data: pedidosUsuario, error } =
      await this.delivery.traerPedidosUsuario(this.auth.userDB()?.id || '');

    if (error || !pedidosUsuario) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return pedidoDelivery;
    }

    const pedidoActual = pedidosUsuario.find(
      (pedido) => pedido.pago_confirmacion == false && pedido.aprobado !== false
    );
    if (!pedidoActual) {
      return pedidoDelivery;
    }

    this.clienteState.setPedido(pedidoActual);
    pedidoDelivery.realizado = true;
    pedidoDelivery.aprobado = pedidoActual.aprobado ?? false;
    pedidoDelivery.enCamino = pedidoActual.delivery_listo;
    pedidoDelivery.entregado = pedidoActual.entregado;
    pedidoDelivery.pago = pedidoActual.pago;

    return pedidoDelivery;
  }
  // ==================== Fin comprobar estados ====================

  // Acciones
  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  async escanearInicio() {
    this.mostrarSpinner = true;
    const [escaneo, { data: reserva, error }] = await Promise.all([
      this.scan.escanearQR(),
      this.db.buscarReserva(this.auth.userDB()?.id || ''),
    ]);
    this.mostrarSpinner = false;

    if (!escaneo) return;

    if (error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    const timestampActual = Date.now();
    let reservaAntigua = false;
    let timestampReserva;
    let diferencia = 0;
    if (reserva) {
      const _8_HORAS = 28_800_000;
      timestampReserva = new Date(reserva.fecha).getTime();
      diferencia = timestampActual - timestampReserva;
      reservaAntigua = diferencia > _8_HORAS;
    }

    if (!reserva || reservaAntigua) {
      if (escaneo !== 'Amanecer Culinario - Ingreso') {
        this.ui.mostrarToast('QR inválido', 'error');
      } else {
        this.ui.mostrarToast('Bienvenido a Amanecer Culinario', 'exito');
        this.clienteState.setEstado('lista-espera');
      }
      return;
    }

    // @ts-ignore
    const mesa = reserva.mesa as { id: number; numero: number };

    const [_, idMesaEscaneada, numeroMesaEscaneada] = escaneo.split('&');
    if (mesa.id !== +idMesaEscaneada || mesa.numero !== +numeroMesaEscaneada) {
      this.ui.mostrarToast(
        `Ésta no es tu mesa asignada.\nTu mesa es la número ${mesa.numero}`,
        'error'
      );
      return;
    }

    const _45Minutos = 1000 * 60 * 45;
    const fechaReserva = new Date(reserva.fecha);

    if (diferencia > _45Minutos || diferencia < -_45Minutos) {
      this.ui.mostrarToast(
        `La reserva es el día ${fechaReserva.toLocaleDateString()} a las ${fechaReserva.toLocaleTimeString()} Puede ocupar la mesa 45 minutos antes o después`,
        'error'
      );
      return;
    }

    this.ocuparMesa(mesa.id, true);
  }

  async sumarseListaEspera() {
    this.mostrarSpinner = true;
    const error = await this.db.agregarListaEspera(
      this.auth.userDB()?.id || ''
    );
    this.mostrarSpinner = false;

    if (error) {
      // 23505: ya existe en la tabla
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

  abrirChatClienteDelivery() {
    this.comunicacionService.setChatClienteDeliveryAbierto(true);
  }

  async validarMesaAsignada(): Promise<number | null> {
    this.mostrarSpinner = true;
    const [lecturaQR, { data, error }] = await Promise.all([
      this.scan.escanearQR(),
      this.db.buscarMesaAsignada(this.auth.userDB()?.id || ''),
    ]);
    this.mostrarSpinner = false;

    if (!lecturaQR) {
      this.mostrarSpinner = false;
      return null;
    }

    if (!data || error) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return null;
    }

    const mesaDb = data;
    const [_, idMesaEscaneada, numeroMesaEscaneada] = lecturaQR.split('&');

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

  async ocuparMesa(idMesa: number, desdeReserva: boolean = false) {
    this.mostrarSpinner = true;
    let errorOcuparMesa;
    if (desdeReserva) {
      errorOcuparMesa = await this.db.ocuparMesa(
        idMesa,
        this.auth.userDB()?.id
      );
    } else {
      errorOcuparMesa = await this.db.ocuparMesa(idMesa);
    }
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
}
