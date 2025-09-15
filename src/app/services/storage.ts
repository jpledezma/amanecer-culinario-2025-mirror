import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  authService = inject(AuthService);
  supabase: SupabaseClient;

  constructor() {
    this.supabase = this.authService.supabase;
  }

  async guardarImagen(
    img: Blob,
    nombre: string,
    extension: string,
    bucket: string
  ) {
    const { data, error } = await this.supabase.storage
      .from(bucket)
      .upload(nombre, img, { contentType: `image/${extension}` });

    return error;
  }
}
