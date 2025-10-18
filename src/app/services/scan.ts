import { Injectable } from '@angular/core';
import {
  CapacitorBarcodeScanner as Scanner,
  CapacitorBarcodeScannerTypeHint,
} from '@capacitor/barcode-scanner';
import { Dni } from '../interfaces/dni';

@Injectable({
  providedIn: 'root',
})
export class ScanService {
  async escanearQR(): Promise<string | undefined> {
    const data = await Scanner.scanBarcode({
      hint: CapacitorBarcodeScannerTypeHint.QR_CODE,
    });

    return data.ScanResult;
  }

  async escanearDni(): Promise<Dni | undefined> {
    const scanData = await Scanner.scanBarcode({
      hint: CapacitorBarcodeScannerTypeHint.PDF_417,
    });

    const datosDni = scanData.ScanResult.split('@');
    let cuil: string | undefined;

    if (datosDni[8]) {
      // numeros separados
      let s = datosDni[8].split('');
      cuil = `${s[0]}${s[1]}${datosDni[4]}${s[2]}`;
    }

    const dni: Dni = {
      numeroTramite: Number(datosDni[0]),
      apellido: datosDni[1],
      nombre: datosDni[2],
      sexo: datosDni[3],
      numeroDni: Number(datosDni[4]),
      ejemplar: datosDni[5],
      fechaNacimiento: datosDni[6],
      fechaEmision: datosDni[7],
      cuil: cuil,
    };

    return dni;
  }
}
