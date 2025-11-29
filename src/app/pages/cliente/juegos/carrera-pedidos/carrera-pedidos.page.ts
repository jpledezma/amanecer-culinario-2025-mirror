import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  inject,
  OnDestroy,
} from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonFooter,
  IonButton,
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { Motion } from '@capacitor/motion';
import { UiService } from 'src/app/services/ui';

interface Obstaculo {
  tipo: 'banana' | 'cuchillo' | 'pescado';
  x: number;
  y: number;
}

@Component({
  selector: 'app-carrera-pedidos',
  templateUrl: './carrera-pedidos.page.html',
  styleUrls: ['./carrera-pedidos.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonFooter,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
  ],
})
export class CarreraPedidosPage implements OnDestroy, OnInit {
  @ViewChild('areaJuego') areaJuego!: ElementRef;
  @ViewChild('mozo') mozo!: ElementRef;
  @ViewChild('mesa') mesa!: ElementRef;

  router = inject(Router);
  ui = inject(UiService);

  juegoTerminado: boolean = false;
  jugando: boolean = false;
  mensaje: string = '';
  puedeAplicarDescuento = true;

  areaRect: any;
  mesaRect: any;
  obstacles: Obstaculo[] = [];
  boxesObstaculos: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  }[] = [];
  diametroObstaculo = 45;
  resultado: 'perdido' | 'ganado' = 'ganado';

  mozoX = 20;
  mozoY = 20;

  pathImagenes = {
    banana: '../../../../../assets/images/icons/banana.png',
    cuchillo: '../../../../../assets/images/icons/cuchillo.png',
    pescado: '../../../../../assets/images/icons/pescado.png',
  };

  sonidoInicio = new Audio('../../../../../assets/sounds/start.ogg');
  sonidoDerrota = new Audio('../../../../../assets/sounds/lose.ogg');
  sonidoVictoria = new Audio('../../../../../assets/sounds/win.ogg');

  constructor() {}

  ngOnInit() {
    this.agregarListenerMovimientos();
  }

  ngOnDestroy() {
    Motion.removeAllListeners();
  }

  agregarListenerMovimientos() {
    Motion.addListener('orientation', (event) => {
      if (this.juegoTerminado) {
        return;
      }
      if (event.beta > 8) {
        // arriba
        this.mozoY -= 2;
      }

      if (event.beta < -8) {
        // abajo
        this.mozoY += 2;
      }

      if (event.gamma > 8) {
        // derecha
        this.mozoX += 2;
      }

      if (event.gamma < -8) {
        // izquierda
        this.mozoX -= 2;
      }
      this.renderMozo();
      this.detectarColisiones();
    });
  }

  /*
  agregarListenerTeclado() {
    document.body.addEventListener('keydown', (event) => {
      event.preventDefault();
      if (this.juegoTerminado) {
        return;
      }

      if (event.key === 'w') {
        this.mozoY += 5;
      }
      if (event.key === 'a') {
        this.mozoX -= 5;
      }
      if (event.key === 's') {
        this.mozoY -= 5;
      }
      if (event.key === 'd') {
        this.mozoX += 5;
      }
      this.renderMozo();
      this.detectarColisiones();
    });
  }
  */

  reproducirSonido(sound: HTMLAudioElement) {
    sound.currentTime = 0; // Reinicia el sonido
    sound.play();
  }

  iniciarJuego() {
    // this.agregarListenerMovimientos();
    // this.agregarListenerTeclado();
    this.jugando = true;
    this.juegoTerminado = false;
    this.reproducirSonido(this.sonidoInicio);
    // debería haber una mejor forma de hacer esto
    setTimeout(() => {
      this.generarObjetos();
      this.renderMozo();
    }, 20);
    setTimeout(() => {
      this.obtenerBoxesObjetos();
      this.almacenarPosiciones();
    }, 100);
  }

  reiniciarJuego() {
    this.jugando = false;
    this.mozoX = 20;
    this.mozoY = 20;
    this.boxesObstaculos.length = 0;

    this.iniciarJuego();
  }

  renderMozo() {
    const mozo = this.mozo.nativeElement;
    mozo.style.left = this.mozoX + 'px';
    mozo.style.bottom = this.mozoY + 'px';
  }

  generarObjetos() {
    const area = this.areaJuego.nativeElement;
    const tipos = ['banana', 'cuchillo', 'pescado'];

    const minX = area.clientWidth * 0.2;
    const maxX = area.clientWidth * 0.7;
    const minY = area.clientHeight * 0.2;
    const maxY = area.clientHeight * 0.7;

    const distanciaMinima = 120;
    const obstaculosPuestos: Obstaculo[] = [];

    for (let type of tipos) {
      let x = 0;
      let y = 0;
      let valido = false;
      let intentos = 0;

      while (!valido && intentos < 50) {
        intentos++;

        x = Math.random() * (maxX - minX) + minX;
        y = Math.random() * (maxY - minY) + minY;
        x = Math.round(x);
        y = Math.round(y);

        valido = true;
        for (let other of obstaculosPuestos) {
          const distanciaX = x - other.x;
          const distanciaY = y - other.y;
          const distancia = Math.sqrt(
            distanciaX * distanciaX + distanciaY * distanciaY
          );
          if (distancia < distanciaMinima) {
            valido = false;
            break;
          }
        }
      }

      // @ts-ignore
      obstaculosPuestos.push({ tipo: type, x, y });
    }

    this.obstacles = obstaculosPuestos;
  }

  almacenarPosiciones() {
    const area = this.areaJuego.nativeElement.getBoundingClientRect();
    const mesaRect = this.mesa.nativeElement.getBoundingClientRect();
    this.areaRect = area;
    this.mesaRect = mesaRect;
  }
  detectarColisiones() {
    if (!this.mesaRect || !this.areaRect) {
      return;
    }
    const mozoRect = this.mozo.nativeElement.getBoundingClientRect();
    const mozo = {
      left: mozoRect.left + 18,
      right: mozoRect.right - 18,
      top: mozoRect.top,
      bottom: mozoRect.bottom,
    };

    // Victoria
    const overlap =
      mozo.left < this.mesaRect.right &&
      mozo.right > this.mesaRect.left &&
      mozo.top < this.mesaRect.bottom &&
      mozo.bottom > this.mesaRect.top;

    if (overlap) {
      this.ganar();
      if (this.puedeAplicarDescuento) {
        this.ui.mostrarToast(
          '¡Se aplicó un descuento del 15% a tu pedido!',
          'exito'
        );
      }
      this.puedeAplicarDescuento = false;
      return;
    }

    // Bordes
    if (
      mozo.left < this.areaRect.left ||
      mozo.right > this.areaRect.right ||
      mozo.bottom > this.areaRect.bottom ||
      mozo.top < this.areaRect.top
    ) {
      this.perder();
      this.puedeAplicarDescuento = false;
      return;
    }

    for (let obstaculo of this.boxesObstaculos) {
      const overlapObstaculo =
        mozo.left < obstaculo.right &&
        mozo.right > obstaculo.left &&
        mozo.top < obstaculo.bottom &&
        mozo.bottom > obstaculo.top;

      if (overlapObstaculo) {
        this.puedeAplicarDescuento = false;
        this.perder();
        return;
      }
    }
  }

  obtenerBoxesObjetos() {
    const obstaculos = document.querySelectorAll('.obstaculo');
    obstaculos.forEach((obstaculo) => {
      const rect = obstaculo.getBoundingClientRect();
      this.boxesObstaculos.push({
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
      });
    });
  }

  perder() {
    if (this.juegoTerminado) {
      return;
    }

    navigator.vibrate?.([600, 150, 600, 200, 800]);
    this.reproducirSonido(this.sonidoDerrota);
    this.mensaje = 'Perdiste. Más suerte la próxima vez';
    this.juegoTerminado = true;
    this.resultado = 'perdido';
    // Motion.removeAllListeners();
  }

  ganar() {
    if (this.juegoTerminado) {
      return;
    }
    this.reproducirSonido(this.sonidoVictoria);
    this.juegoTerminado = true;
    this.mensaje = '¡Llegaste a la mesa!';
    // Motion.removeAllListeners();
  }
}
