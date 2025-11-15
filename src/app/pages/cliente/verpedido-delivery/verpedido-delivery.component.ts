import {
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RealtimeChannel } from '@supabase/supabase-js';
import { MensajeChat } from 'src/app/interfaces/mensaje-chat';
import { AuthService } from 'src/app/services/auth';
import { DbService } from 'src/app/services/db';
import { UiService } from 'src/app/services/ui';
import { send } from 'ionicons/icons';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PushNotificationsService } from 'src/app/services/push-notifications';
import { TipoNotificacion } from 'src/app/enums/tipo-notificacion';
import { DatePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { Router } from '@angular/router';
import { ClienteStateService } from 'src/app/services/cliente-state';

@Component({
  selector: 'app-verpedido-delivery',
  templateUrl: './verpedido-delivery.component.html',
  styleUrls: ['./verpedido-delivery.component.scss'],
  imports: [IonicModule, CommonModule, FormsModule],
})
export class VerpedidoDeliveryComponent implements OnInit, OnDestroy {
  vistaActual = 'pedidos';
  pedidosDelivery: any[] = [];
  dbService = inject(DbService);
  authService = inject(AuthService);
  router = inject(Router);
  uiService = inject(UiService);
  pushNotifications = inject(PushNotificationsService);
  clientState = inject(ClienteStateService);

  mensajes = signal<MensajeChat[]>([]);
  suscripcion!: RealtimeChannel;
  mostrarSpinner = false;

  mensajeParaEnviar = '';
  cliente = computed(() => this.authService.userDB());

  constructor() {
    addIcons({ send });
  }

  async cargarPedidosDelivery() {
    const { data, error } = await this.dbService.traerPedidosPorUsuario(
      (await this.authService.supabase.auth.getUser()).data.user?.id || ''
    );

    if (error) {
      console.error('Error al cargar pedidos:', error);
      return;
    }

    if (data && data.length > 0) {
      // Procesamos cada pedido para asegurar productos y subtotal
      this.pedidosDelivery = data.map((pedido) => {
        let productos: any[] = [];
        if (pedido.productos) {
          if (Array.isArray(pedido.productos)) {
            productos = pedido.productos;
          } else {
            productos = Object.values(pedido.productos).flat();
          }
        }
        //console.log(this.pedidosDelivery.productos);
        return {
          ...pedido,
          productos,
          subtotal: pedido.subtotal ?? 0,
          direccion: pedido.direccion ?? {},
        };
      });
    } else {
      this.pedidosDelivery = [];
    }
  }

  async ngOnInit() {
    console.log('ngOnInit ejecutado');

    const esperarCliente = async () => {
      let intentos = 0;
      while (!this.cliente() && intentos < 20) {
        await new Promise((r) => setTimeout(r, 600)); // espera 300ms
        intentos++;
      }
      return this.cliente();
    };
    this.cargarPedidosDelivery();
    const cliente = await esperarCliente();

    if (!cliente) {
      console.error(
        '❌ No se pudo obtener el cliente tras varios intentos',
        cliente
      );
      return;
    }

    console.log('Cliente cargado:', cliente.id);

    const data = await this.dbService.leerMensajesChatClienteDelivery(
      cliente.id
    );
    console.log('Mensajes cargados:', data);
    this.mensajes.set([...data]);
    this.irAbajo();

    // 🔹 Suscribirse a cambios en tiempo real
    const canal = this.dbService.supabase.channel('table-db-changes');

    this.suscripcion = canal.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_delivery',
      },
      async (payload) => {
        console.log('📦 Evento recibido de Supabase:', payload);
        const esConsultaDelCliente =
          payload.new['id_usuario'] === this.cliente()?.id;
        const esRespuestaDelMozo =
          payload.new['respuesta_id_cliente'] === this.cliente()?.id;

        if (!esConsultaDelCliente && !esRespuestaDelMozo) return;

        const { data: datosUsuario } = await this.dbService.buscarUsuario(
          payload.new['id_usuario']
        );

        const nuevoMensaje: MensajeChat = payload.new as MensajeChat;
        nuevoMensaje.usuario = datosUsuario;

        this.mensajes.update((mensajesViejos) => [
          ...mensajesViejos,
          nuevoMensaje,
        ]);
        this.irAbajo();
      }
    );

    this.suscripcion.subscribe();
  }

  ngOnDestroy(): void {
    if (this.suscripcion) {
      this.suscripcion.unsubscribe();
    }
  }

  irAbajo() {
    const contenedorMensajes = document.querySelector('.mensajes');
    setTimeout(() => contenedorMensajes?.scroll({ top: 1000 }), 10);
  }

  async enviarMensaje() {
    const cliente = this.cliente();
    if (!cliente) {
      this.uiService.mostrarToast(
        'No se encontró el usuario autenticado',
        'error'
      );
      return;
    }

    const error = await this.dbService.enviarMensajeClienteDelivery(
      cliente.id,
      this.mensajeParaEnviar
    );

    if (error) {
      this.uiService.mostrarToast('No se pudo enviar el mensaje', 'error');
      return;
    }

    this.enviarNotificaciones(this.mensajeParaEnviar);
    this.mensajeParaEnviar = '';
  }

  async enviarNotificaciones(mensaje: string) {
    const { data, error } = await this.dbService.buscarTokensDeliverys();
    if (error || !data) return;

    const cliente = this.cliente();
    const mesaCliente = cliente?.mesa || 'desconocida';

    for (const delivery of data) {
      if (delivery.token_push) {
        this.pushNotifications.enviarNotificacion({
          titulo: `Nueva consulta - Mesa ${mesaCliente}`,
          cuerpo: `Mesa ${mesaCliente}: ${mensaje}`,
          tokenDispositivo: delivery.token_push,
          data: { tipo: TipoNotificacion.ConsultaCliente },
        });
      }
    }
  }

  confirmarPago() {
    this.router.navigateByUrl('/cliente/pago-delivery');
  }
  
  async confirmarEntrega(idDelivery: number) {
    const respuesta = await this.uiService.mostrarActionSheetAceptarCancelar(
      '¿Seguro quieres confirmar la entrega del pedido?',
      'success'
    );
    if (respuesta !== true) return;

    const error = await this.dbService.confirmarEntregaDelivery(idDelivery);

    if (error) {
      this.uiService.mostrarToast(
        'Ocurrió un error al confirmar la entrega',
        'error'
      );
      return;
    }

    this.uiService.mostrarToast('Entrega confirmada correctamente', 'exito');
    this.clientState.setEstado('pedido-entregado');

    // 🔄 Actualizar el pedido localmente
    const pedido = this.pedidosDelivery.find((p) => p.id === idDelivery);
    if (pedido) pedido.entregado = true;

    this.router.navigateByUrl('/cliente/inicio');
  }
}
