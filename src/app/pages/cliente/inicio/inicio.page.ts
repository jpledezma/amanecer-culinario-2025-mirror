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
import { Mesa } from 'src/app/interfaces/mesa'; // Importar la interfaz Mesa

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
    const session = await this.auth.checkSession();
    console.log('Sesión:', session);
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
  } // Comprobar estados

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
    } // Si no hay una asignación activa (id_cliente_actual), retorna falso. // Esto es clave para que el cliente con una reserva PENDIENTE (solo id_cliente_reserva) // permanezca en el estado 'inicio-sesion'.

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
  } // Acciones

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }
  /**
   * 🆕 Helper para buscar si existe una reserva asociada al usuario (por id_cliente_reserva)
   * incluso si la mesa no está marcada como 'asignada' por id_cliente_actual.
   */

  async buscarReservaActiva(): Promise<Mesa | null> {
    const userIdString = this.auth.userDB()?.id; // Tipo: string | undefined
    if (!userIdString) {
      return null;
    }

    // 🛑 CORRECCIÓN DE ERROR DE TIPOS (2367)
    // Convertimos el ID del usuario (string) a número para compararlo con id_cliente_reserva (number | null)
    const userIdNumber = Number(userIdString);
    if (isNaN(userIdNumber)) {
      // Si el ID del usuario no es un número (ej: es un UUID), esto fallará.
      // Si usas UUIDs, la interfaz Mesa DEBE tener id_cliente_reserva como string | null.
      return null;
    }

    // Reutilizamos buscarMesaAsignada, asumiendo que el DbService es capaz de encontrar la mesa
    // por id_cliente_reserva si no está asignada por id_cliente_actual.
    const { data: mesa, error } = await this.db.buscarMesaAsignada(
      userIdString
    );

    if (error || !mesa) return null; // Verificamos explícitamente los campos de reserva.

    // La comparación ahora es number === number
    if (mesa.id_cliente_reserva === userIdNumber && mesa.fecha_reserva) {
      return mesa as Mesa;
    }

    return null;
  }

  async escanearInicio() {
    const escaneo = await this.scan.escanearQR();
    if (!escaneo) return;
    if (escaneo !== 'Amanecer Culinario - Ingreso') {
      this.ui.mostrarToast('QR inválido', 'error');
      return;
    } // 🆕 **NUEVA VALIDACIÓN** // Si tiene una reserva, no puede pasar a la lista de espera.

    const mesaReserva = await this.buscarReservaActiva();

    if (mesaReserva) {
      this.ui.mostrarToast(
        'Ya tiene una reserva confirmada. Utilice el botón "Escanear Mesa" para confirmar la hora y ocupar su mesa.',
        'info'
      );
      return;
    }

    this.ui.mostrarToast(
      'Bienvenido a Amanecer Culinario. Puede sumarse a la lista de espera.',
      'exito'
    );
    this.clienteState.setEstado('lista-espera');
  }

  async sumarseListaEspera() {
    this.mostrarSpinner = true;
    const error = await this.db.agregarListaEspera(
      this.auth.userDB()?.id || ''
    );
    this.mostrarSpinner = false; // 23505: ya existe en la tabla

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
  /**
   * Valida si la mesa asignada corresponde a una reserva y si el escaneo
   * se realiza dentro de los 45 minutos (antes o después) de la hora de la reserva.
   * @param idMesa El ID de la mesa validada por QR.
   * @returns true si era una reserva (y se manejó el flujo, exitoso o fallido por tiempo), false si no era una reserva.
   */

  async validarReserva(idMesa: number): Promise<boolean> {
    const mesa = await this.buscarReservaActiva(); // 1. Si no hay reserva asociada (o no se encontró), retorna false

    if (!mesa) {
      return false;
    } // 2. Verificar que el QR escaneado coincida con la mesa reservada

    if (mesa.id !== idMesa) {
      this.ui.mostrarToast(
        'Error: El QR escaneado no coincide con tu reserva.',
        'error'
      );
      return true;
    }

    const fechaReserva = mesa.fecha_reserva!;
    const ahora = new Date(); // 3. Establecer el margen de 45 minutos (en milisegundos)

    const margenMs = 45 * 60 * 1000;

    const limiteTemprano = fechaReserva.getTime() - margenMs;
    const limiteTarde = fechaReserva.getTime() + margenMs; // 4. Evaluar el tiempo actual

    if (ahora.getTime() >= limiteTemprano && ahora.getTime() <= limiteTarde) {
      // ✅ En el rango: Ocupar la mesa y notificar éxito
      await this.ocuparMesa(idMesa, true); // Ocupar mesa con confirmación de reserva
      this.ui.mostrarToast(
        'Reserva confirmada. ¡Bienvenido a su mesa!',
        'exito'
      );
      return true;
    } else {
      // Fuera del rango: Informar hora.
      const horaReserva = fechaReserva.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      let mensaje: string;
      if (ahora.getTime() < limiteTemprano) {
        mensaje = `Es **demasiado temprano**. Su reserva es a las ${horaReserva}.`;
      } else {
        mensaje = `Es **demasiado tarde**. Su reserva fue a las ${horaReserva}.`;
      }

      this.ui.mostrarToast(mensaje, 'info');
      return true;
    }
  }

  async escanearMesa() {
    const idMesa = await this.validarMesaAsignada();
    if (idMesa == null) {
      return;
    } // 1. PRIORIDAD A RESERVA: Si existe una reserva, la validamos primero.

    const esReserva = await this.validarReserva(idMesa);
    if (esReserva) {
      return; // El flujo de reserva (éxito o fallo por hora) ha terminado.
    } // 2. Flujo ESTÁNDAR: Solo si no era una reserva o la reserva falló la validación inicial.

    switch (this.estadoCliente) {
      case 'mesa-asignada': // Asignación por lista de espera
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

      default: // Si el estado es 'inicio-sesion' y no es una reserva (o el Maitre no ha asignado nada),
        // simplemente no ocurre nada (se asume que el QR escaneado no es de su interés).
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
      this.db.buscarMesaAsignada(this.auth.userDB()?.id || ''), // Busca la mesa asignada por id_cliente_actual
    ]);
    this.mostrarSpinner = false;

    if (!lecturaQR) {
      return null;
    } // 🆕 Se agrega una búsqueda de reserva por separado en caso de que buscarMesaAsignada falle

    let mesaDb = data; // Si no hay mesa asignada (flujo lista de espera), verificamos si existe una reserva (flujo reserva)

    if (!mesaDb) {
      mesaDb = await this.buscarReservaActiva();
    }

    if (!mesaDb || error) {
      this.ui.mostrarToast(
        'No tienes mesa asignada ni reserva activa.',
        'error'
      );
      return null;
    }

    const [idMesaEscaneada, numeroMesaEscaneada] = lecturaQR.split('&');

    if (
      mesaDb.id !== +idMesaEscaneada ||
      mesaDb.numero !== +numeroMesaEscaneada
    ) {
      this.ui.mostrarToast(
        `Ésta no es tu mesa asignada ni reservada.\nTu mesa es la número ${mesaDb.numero}`,
        'error'
      );
      return null;
    }

    return mesaDb.id;
  }

  async ocuparMesa(idMesa: number, esReserva: boolean = false) {
    this.mostrarSpinner = true;
    const errorOcuparMesa = await this.db.ocuparMesa(idMesa);
    this.mostrarSpinner = false;

    if (errorOcuparMesa) {
      this.ui.mostrarToast('Ocurrió un error inesperado', 'error');
      return;
    }

    this.clienteState.setEstado('mesa-ocupada'); // Si no es reserva, muestra el toast genérico. Si es reserva, el toast se mostró en validarReserva.
    if (!esReserva) {
      this.ui.mostrarToast('Mesa ocupada con éxito', 'exito');
    }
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
