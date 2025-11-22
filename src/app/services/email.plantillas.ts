import { Reserva } from '../interfaces/reserva';

function crearPlantillaFactura(
  nombre: string,
  urlFactura: string,
  total: number
) {
  const fechaActual = new Date();
  const añoActual = fechaActual.getFullYear();
  const fecha = `${fechaActual.getDate()}/${
    fechaActual.getMonth() + 1
  }/${añoActual}`;
  const hora = `${fechaActual.getHours()}:${fechaActual.getMinutes()}`;

  return `
  <div style="max-width:600px;margin:0 auto;padding:20px;background: #fdf5c4;
  border:1px solid #e5e7eb;border-radius:8px;
  font-family:Arial,Helvetica,sans-serif;color: #424242;">
    <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo" 
    style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">

    <h2 style="margin:0 0 12px 0;font-size:20px;color: #613605; text-align: center;">
      Pago confirmado
    </h2>

    <p style="margin:0 0 16px 0;line-height:1.5;">
    Hola <strong>${nombre}</strong>,<br>
    Hemos confirmado un pago de $${total} el día ${fecha}, a las ${hora} hs.
    </p>  

    <a style="margin:0 0 16px 0;line-height:1.5;font-size:18px" href="${urlFactura}">
    Puedes ver la factura accediendo a este enlace.
    </a>

    <br>
  
    <p style="margin:0 0 16px 0;line-height:1.5;">
      Si crees que se trata de un error, 
      responde a este correo o contacta con la administración del restaurante.
    </p>

    <p style="margin:20px 0 0 0;font-size:12px;color: #9e4816;">
      © ${añoActual} Amanecer Culinario. Todos los derechos reservados.
    </p>
  </div>
  `;
}

function crearPlantillaAprobado(nombre: string) {
  const añoActual = new Date().getFullYear();
  return `
  <div
    style="max-width:600px;margin:0 auto;padding:20px;background: #c9fdc4;
    border:1px solid #e5e7eb;border-radius:8px;
    font-family:Arial,Helvetica,sans-serif;color: #424242;">
    <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo"
      style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">

    <h2 style="margin:0 0 12px 0;font-size:20px;color: #086105; text-align: center;">
      ¡Tu registro ha sido aprobado ✅!
    </h2>

    <p style="margin:0 0 16px 0;line-height:1.5;">
      Hola <strong>${nombre}</strong>,<br> Nos alegra informarte que tu cuenta ha sido aprobada por el equipo
      administrativo. Ya puedes iniciar sesión y
      comenzar a usar la app de <strong>Amanecer culinario</strong>.
    </p>

    <p style="margin:20px 0 0 0;font-size:14px;">
      Si tienes alguna duda, responde a este correo o contacta con la administración del restaurante.
    </p>

    <p style="margin:20px 0 0 0;font-size:12px;color: #9e4816;">
      © ${añoActual} Amanecer Culinario. Todos los derechos reservados.
    </p>
  </div>
  `;
}

function crearPlantillaRechazado(nombre: string) {
  const añoActual = new Date().getFullYear();
  return `
  <div style="max-width:600px;margin:0 auto;padding:20px;background: #fdc4c4;
  border:1px solid #e5e7eb;border-radius:8px;
  font-family:Arial,Helvetica,sans-serif;color: #424242;">
    <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo" 
    style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">

    <h2 style="margin:0 0 12px 0;font-size:20px;color: #610505ff; text-align: center;">
      Lamentablemente tu registro no fue aprobado ⛔
    </h2>

    <p style="margin:0 0 16px 0;line-height:1.5;">
      Hola <strong>${nombre}</strong>,<br>
      Tras revisar tu solicitud, el administrador decidió no aprobar tu cuenta
    </p>  
  
    <p style="margin:0 0 16px 0;line-height:1.5;">
      Si crees que se trata de un error o quieres solicitar una nueva revisión, 
      responde a este correo o contacta con la administración del restaurante.
    </p>

    <p style="margin:20px 0 0 0;font-size:12px;color: #9e4816;">
      © ${añoActual} Amanecer Culinario. Todos los derechos reservados.
    </p>
  </div>
  `;
}

function crearPlantillaCorreoRechazoReserva(reserva: Reserva, motivo: string) {
  return `
  <div style="
    font-family: 'Poppins', sans-serif;
    background: #fff5f3;
    padding: 20px;
    border-radius: 10px;
    color: #333;
  ">
     <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo"
      style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">
    <h2 style="color: #c62828;text-align:center;margin-top:10px">Reserva rechazada</h2>

    <p>Hola <strong>${reserva.usuario.nombre}</strong>,</p>
    <p>Lamentamos informarte que tu reserva del día <strong>${new Date(
      reserva.fecha
    ).toLocaleString('es-AR')}</strong> ha sido rechazada.</p>

    <p><strong>Motivo:</strong> ${motivo}</p>

    <p style="margin-top:20px;font-size:0.9rem;color: #666">
      Equipo de Amanecer Culinario
    </p>
  </div>`;
}

function crearPlantillaCorreoConfirmacionReserva(reserva: Reserva, mesa: any) {
  return `
  <div style="
    font-family: 'Poppins', sans-serif;
    background: #e8fff3;
    padding: 20px;
    border-radius: 10px;
    color: #333;
  ">
    <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo"
      style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">
    <h2 style="color: #2e7d32;text-align:center;margin-top:10px">¡Reserva confirmada!</h2>

    <p>Hola <strong>${reserva.usuario.nombre}</strong>,</p>
    <p>Tu reserva para el día <strong>${new Date(reserva.fecha).toLocaleString(
      'es-AR'
    )}</strong> ha sido confirmada ✅.</p>

    <p><strong>Mesa asignada:</strong> ${mesa.numero}</p>
    <p><strong>Capacidad:</strong> ${mesa.cantidad_comensales}</p>

    <p style="margin-top:20px;font-size:0.9rem;color: #666">
      ¡Te esperamos en Amanecer Culinario!
    </p>
  </div>`;
}

export {
  crearPlantillaAprobado,
  crearPlantillaRechazado,
  crearPlantillaFactura,
  crearPlantillaCorreoRechazoReserva,
  crearPlantillaCorreoConfirmacionReserva,
};
