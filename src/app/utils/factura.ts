import { DatosFactura } from '../interfaces/datos-factura';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
pdfMake.vfs = pdfFonts.vfs;

async function crearFacturaPDF(datos: DatosFactura): Promise<Blob> {
  const { logo64 } = await import('../utils/img');
  const fechaActual = new Date();
  const datosCliente = [['Nombre:', datos.cliente.nombre]];
  if (datos.cliente.dni) {
    datosCliente.push(['DNI:', `${datos.cliente.dni}`]);
  }

  const docDefinition = {
    content: [
      {
        columns: [
          {
            image: logo64,
            width: 80,
          },
          [
            { text: 'Amanecer Culinario', style: 'titulo' },
            { text: 'Av. Mitre 750, Avellaneda', style: 'subtitulo' },
          ],
          {
            text: [
              {
                text: `Pedido #${String(datos.idPedido).padStart(4, '0')}\n`,
                bold: true,
              },
              `Fecha: ${fechaActual.getDate()}/${
                fechaActual.getMonth() + 1
              }/${fechaActual.getFullYear()}`,
            ],
            alignment: 'right',
          },
        ],
      },
      { text: '\n\nCliente', style: 'seccion' },
      {
        table: {
          widths: ['auto', '*'],
          body: datosCliente,
        },
        layout: 'noBorders',
      },
      { text: '\nDetalle de productos', style: 'seccion' },
      {
        table: {
          widths: ['*', 'auto', 'auto', 'auto'],
          body: [
            ['Producto', 'Cant.', 'Precio', 'Subtotal'],
            ...datos.productos.map((p) => [
              p.nombre,
              p.cantidad,
              `$${p.precio.toLocaleString('es-AR')}`,
              `$${(p.cantidad * p.precio).toLocaleString('es-AR')}`,
            ]),
            [
              { text: 'Descuento', colSpan: 3, alignment: 'right' },
              {},
              {},
              {
                text: `-$${datos.descuento.toLocaleString('es-AR')}`,
                bold: true,
              },
            ],
            [
              { text: 'Propina', colSpan: 3, alignment: 'right' },
              {},
              {},
              { text: `$${datos.propina.toLocaleString('es-AR')}`, bold: true },
            ],
            [
              { text: 'TOTAL', colSpan: 3, alignment: 'right' },
              {},
              {},
              { text: `$${datos.total.toLocaleString('es-AR')}`, bold: true },
            ],
          ],
        },
      },
      {
        text: '\nGracias por su compra',
        style: 'pie',
        alignment: 'center',
        margin: [0, 20, 0, 0],
      },
    ],
    styles: {
      titulo: { fontSize: 18, bold: true },
      subtitulo: { fontSize: 10 },
      seccion: { fontSize: 14, bold: true, margin: [0, 10, 0, 5] },
      pie: { fontSize: 10, italics: true, color: '#555' },
    },
  };

  return new Promise((resolve) => {
    // @ts-ignore
    const pdfDoc = pdfMake.createPdf(docDefinition);
    pdfDoc.getBlob((blob) => resolve(blob));
  });
}

export { crearFacturaPDF };
