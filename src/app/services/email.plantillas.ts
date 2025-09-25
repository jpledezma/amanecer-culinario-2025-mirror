function crearPlantillaAprobado(nombre: string) {
  const añoActual = new Date().getFullYear();
  return `
  <div
    style="max-width:600px;margin:0 auto;padding:20px;background:#fdf5c4;
    border:1px solid #e5e7eb;border-radius:8px;
    font-family:Arial,Helvetica,sans-serif;color:#424242;">
    <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo"
      style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">

    <h2 style="margin:0 0 12px 0;font-size:20px;color:#613605; text-align: center;">
      ¡Tu registro ha sido aprobado!
    </h2>

    <p style="margin:0 0 16px 0;line-height:1.5;">
      Hola <strong>${nombre}</strong>,<br> Nos alegra informarte que tu cuenta ha sido aprobada por el equipo
      administrativo. Ya puedes iniciar sesión y
      comenzar a usar la app de <strong>Amanecer culinario</strong>.
    </p>

    <p style="margin:20px 0 0 0;font-size:14px;">
      Si tienes alguna duda, responde a este correo o contacta con la administración del restaurante.
    </p>

    <p style="margin:20px 0 0 0;font-size:12px;color:#9e4816;">
      © ${añoActual} Amanecer Culinario. Todos los derechos reservados.
    </p>
  </div>
  `;
}

function crearPlantillaRechazado(nombre: string) {
  const añoActual = new Date().getFullYear();
  return `
  <div style="max-width:600px;margin:0 auto;padding:20px;background:#fdf5c4;
  border:1px solid #e5e7eb;border-radius:8px;
  font-family:Arial,Helvetica,sans-serif;color:#424242;">
    <img src="https://bbpsclylfbwqvyigcpja.supabase.co/storage/v1/object/public/productos/logo.png" alt="Logo" 
    style="max-width:120px;display:block; margin: 0 auto; margin-bottom:20px; border-radius: 16px;">

    <h2 style="margin:0 0 12px 0;font-size:20px;color:#613605; text-align: center;">
      Lamentablemente tu registro no fue aprobado
    </h2>

    <p style="margin:0 0 16px 0;line-height:1.5;">
      Hola <strong>${nombre}</strong>,<br>
      Tras revisar tu solicitud, el administrador decidió no aprobar tu cuenta
    </p>  
  
    <p style="margin:0 0 16px 0;line-height:1.5;">
      Si crees que se trata de un error o quieres solicitar una nueva revisión, 
      responde a este correo o contacta con la administración del restaurante.
    </p>

    <p style="margin:20px 0 0 0;font-size:12px;color:#9e4816;">
      © ${añoActual} Amanecer Culinario. Todos los derechos reservados.
    </p>
  </div>
  `;
}

export { crearPlantillaAprobado, crearPlantillaRechazado };
