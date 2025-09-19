import { Component, OnInit,inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../services/auth';
import { FormBuilder, FormGroup, Validators,ReactiveFormsModule  } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';


@Component({
  selector: 'app-maitre',
  templateUrl: './maitre.component.html',
  styleUrls: ['./maitre.component.scss'],
  imports: [IonicModule,ReactiveFormsModule, CommonModule,RouterLink ],
})
export class MaitreComponent  implements OnInit {
  auth = inject(AuthService);
  formOcupadas!: FormGroup;
  formLibres!: FormGroup;
  formSelected: 'ocupadas' | 'libres' | 'cliente'| null = null;
  constructor(private fb: FormBuilder) 
  { 
    this.formOcupadas = this.fb.group({
      numeroMesa: ['', Validators.required],
      personas: ['', [Validators.required, Validators.min(1)]],
      mozo: ['', Validators.required]
    });
    this.formLibres = this.fb.group({
      numeroMesa: ['', Validators.required],
      ubicacion: ['', Validators.required]
    });
  }

  ngOnInit() {
     
  }
   mostrarForm(tipo: 'ocupadas' | 'libres' | 'cliente') {
    this.formSelected = tipo;
  }
  registerbusy() {
    console.log('Mesa Ocupada:', this.formOcupadas.value);
    // Acá podrías mandar a Supabase o API
  }
    registerFree() {
    console.log('Mesa Libre:', this.formLibres.value);
    // Acá podrías mandar a Supabase o API
  }
  registerClient() {
    console.log('Mesa Libre:', this.formLibres.value);
    // Acá podrías mandar a Supabase o API
  }



}
