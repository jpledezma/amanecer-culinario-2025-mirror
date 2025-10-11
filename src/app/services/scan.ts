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

  async escanearMesa(): Promise<number | null> {
    try {
      // Inicia el escaneo de código QR
      const result = await Scanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.QR_CODE,
        scanInstructions: 'Apunta a un código QR de mesa',
        scanButton: true,
        scanText: 'Escanear',
      });

      // Verifica si se obtuvo contenido del código QR
      const resultString = result.ScanResult; // esto es un string
      const resultObj = JSON.parse(resultString); // ahora es un objeto
      console.log(resultObj.numero); // ✅ funciona
      console.log('Resultado del escaneo:', result);

      //result = ScanResult"{\"id\":5,\"numero\":4,\"cantComensales\":4,\"tipo\":\"normal\",\"url_fotos\":\"https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/mesas/4-0\"}"format

      return resultObj.numero;
    } catch (error) {
      console.error('Error al escanear el código QR:', error);
      return null;
    }
  }
  async ComprobarPedido(): Promise<boolean | null> {
    try {
      // Inicia el escaneo de código QR
      const result = await Scanner.scanBarcode({
        hint: CapacitorBarcodeScannerTypeHint.QR_CODE,
        scanInstructions: 'Apunta a un código QR de mesa',
        scanButton: true,
        scanText: 'Escanear',
      });

      // Verifica si se obtuvo contenido del código QR
      const resultString = result.ScanResult; // esto es un string
      const resultObj = JSON.parse(resultString); // ahora es un objeto
      console.log(resultObj.numero); // ✅ funciona
      console.log('Resultado del escaneo:', result);

      //result = ScanResult"{\"id\":5,\"numero\":4,\"cantComensales\":4,\"tipo\":\"normal\",\"url_fotos\":\"https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/mesas/4-0\"}"format

      return resultObj.estadoPedidos;
    } catch (error) {
      console.error('Error al escanear el código QR:', error);
      return null;
    }
  }
}
