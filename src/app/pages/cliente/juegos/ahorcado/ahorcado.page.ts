import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton } from '@ionic/angular/standalone';
import { IonicModule } from "@ionic/angular";

@Component({
  selector: 'app-ahorcado',
  templateUrl: './ahorcado.page.html',
  styleUrls: ['./ahorcado.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class AhorcadoPage implements OnInit {
  palabra = '';
  espacioLetras = '';
  letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  letrasSeleccionadas: string[] = [];
  intentos = 0;
  maximoIntentos = 6;
  gameOver = false;
  mensaje = '';
  puntos = 0;
  palabras: string[] = ["mujer","perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar","canto", "mismo","silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", 
 "vapor", 
 "carta", 
 "barco", 
 "robar", 
 "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media", "mujer", "perro", "amigo", "llama", "juego", "saco", "plano", "tonto", "piano", "perla", "lugar", "canto", "mismo", "silla", "coche", "fuego", "gatos", "rango", "pista", "sabor", "vapor", "carta", "barco", "robar", "largo", "sueño", "cielo", "finca", "tigre", "pasta", "sano", "luzca", "lunes", "mundo", "torre", "niño", "nieve", "poder", "lento", "diosa", "peral", "banco", "calma", "salto", "bosco", "marca", "causa", "beso", "pilar", "media"];


  ngOnInit(): void {
    this.palabraAleatoria();
    this.inicializarJuego();
  }

  palabraAleatoria() {
    const randomIndex = Math.floor(Math.random() * this.palabras.length);
    let palabraOriginal = this.palabras[randomIndex];
    this.palabra = palabraOriginal.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  }

  inicializarJuego() {
    this.espacioLetras = '_'.repeat(this.palabra.length);
    this.letrasSeleccionadas = [];
    this.intentos = 0;
    this.gameOver = false;
    this.mensaje = '';
    this.puntos = 0;
  }

  seleccionarLetra(letter: string): void {
    if (this.gameOver || this.letrasSeleccionadas.includes(letter)) return;
    this.letrasSeleccionadas.push(letter);
    if (this.palabra.includes(letter)) {
      this.actualizarPalabra(letter);
    } else {
      this.intentos++;
    }
    this.verificarFin();
  }

  actualizarPalabra(letra: string): void {
    let nuevaPalabra = '';
    for (let i = 0; i < this.palabra.length; i++) {
      nuevaPalabra += this.letrasSeleccionadas.includes(this.palabra[i]) ? this.palabra[i] : '_';
    }
    this.espacioLetras = nuevaPalabra;
  }

  verificarFin(): void {
    if (this.espacioLetras === this.palabra) {
      this.gameOver = true;
      const intentosUsados = this.intentos;

      if (intentosUsados <= 1) this.puntos = 3;
      else if (intentosUsados == 2) this.puntos = 2;
      else this.puntos = 1;

      this.mensaje = `¡Ganaste! Sumaste ${this.puntos} puntos.`;
    } else if (this.intentos >= this.maximoIntentos) {
      this.gameOver = true;
      this.mensaje = `Perdiste. La palabra era: ${this.palabra}`;
      this.puntos = 0;
    }
  }

  reiniciar(): void {
    this.palabraAleatoria();
    this.inicializarJuego();
  }

 
}
