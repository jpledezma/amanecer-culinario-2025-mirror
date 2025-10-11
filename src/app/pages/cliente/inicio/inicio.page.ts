import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import {
  ClienteStateService,
  EstadoCliente,
} from '../../../services/cliente-state';
import { DbService } from 'src/app/services/db';
import { AuthService } from 'src/app/services/auth';
import { ComunicacionComponentesService } from 'src/app/services/comunicacion-componentes';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss', '../../inicio.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, NgIf],
})
export class InicioClientePage implements OnInit {
  router = inject(Router);
  db = inject(DbService);
  auth = inject(AuthService);
  clienteState = inject(ClienteStateService);
  comunicacionService = inject(ComunicacionComponentesService);

  constructor() {}

  estadoActual: EstadoCliente = 'inicio-sesion';

  // Botones visibles
  showEncuestas = false;
  showListaEspera = false;
  showPerfil = true;
  showMenu = false;
  showChat = false;
  showJuegos = false;
  showSolicitarCuenta = false;
  showMesa = false;

  ngOnInit() {
    this.clienteState.getEstado().subscribe((estado) => {
      this.estadoActual = estado;
      this.actualizarBotones(estado);
    });

    this.verificarPedidosYActualizarBotones();
  }

  actualizarBotones(estado: EstadoCliente) {
    // Reinicio todos
    this.showEncuestas = false;
    this.showListaEspera = false;
    this.showMenu = false;
    this.showChat = false;
    this.showJuegos = false;
    this.showSolicitarCuenta = false;
    this.showMesa = false;

    switch (estado) {
      case 'inicio-sesion':
        // Solo escaneo inicial (botón simular escaneo)
        break;

      case 'opciones-previas':
        // Activar encuestas y lista de espera
        this.showEncuestas = true;
        this.showListaEspera = true;
        break;

      case 'lista-espera':
        // Spinner visible, pero al asignarse la mesa se actualizará
        break;

      case 'mesa-asignada':
        this.showMesa = true;
        this.showMenu = true;
        this.showChat = true;
        break;

      case 'pedido-realizado':
        this.showMesa = true;
        this.showMenu = true;
        this.showChat = true;
        this.showJuegos = true;
        break;

      case 'pedido-entregado':
        this.showMesa = true;
        this.showMenu = true;
        this.showChat = true;
        this.showJuegos = true;
        this.showSolicitarCuenta = true;
        this.showEncuestas = true;
        break;
    }
  }

  simularEscaneo() {
    // Al simular escaneo: pasar directamente a opciones previas
    this.clienteState.setEstado('opciones-previas');
  }

  ponerseEnLista() {
    this.clienteState.setEstado('lista-espera');
    setTimeout(() => {
      this.clienteState.setEstado('mesa-asignada');
    }, 5000); // Simula asignación de mesa
  }

  escaneoMesa() {
    // Botón escanear mesa: mantiene visibilidad de menú y chat
  }

  pedidoRealizado() {
    this.clienteState.setEstado('pedido-realizado');
  }

  pedidoEntregado() {
    this.clienteState.setEstado('pedido-entregado');
  }

  navegar(ruta: string) {
    this.router.navigateByUrl(ruta);
  }

  async verificarPedidosYActualizarBotones() {
    try {
      const {
        data: { user },
      } = await this.auth.supabase.auth.getUser();
      if (!user) return;

      const { data: pedidos, error } = await this.db.traerPedidosUsuario(
        user.id
      );
      if (error) return;

      let tienePedidoNoPagado = false;

      if (pedidos && pedidos.length > 0) {
        // Verifico si hay algún pedido entregado no pagado
        tienePedidoNoPagado = pedidos.some(
          (pedido: any) =>
            (pedido.entregado === true || pedido.entregado === 'true') &&
            (pedido.pago === false || pedido.pago === 'false')
        );

        // Si hay algún pedido entregado
        const pedidoEntregado = pedidos.some(
          (pedido: any) =>
            pedido.entregado === true || pedido.entregado === 'true'
        );

        if (pedidoEntregado) {
          this.clienteState.setEstado('pedido-entregado');
        } else {
          this.clienteState.setEstado('pedido-realizado');
        }
      }

      // Guardamos el flag para condicionar botón de solicitar cuenta
      this.showSolicitarCuenta = tienePedidoNoPagado;
    } catch (err) {
      console.error('Error verificando pedidos:', err);
    }
  }

  abrirChatCliente() {
    this.comunicacionService.setChatClienteAbierto(true);
  }
}
