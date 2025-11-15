import { DatosFactura } from '../interfaces/datos-factura';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
pdfMake.vfs = pdfFonts.vfs;

async function crearFacturaPDF(datos: DatosFactura): Promise<Blob> {
  const { logo64 } = await import('../utils/img');
  const fechaActual = new Date().toLocaleDateString();
  const dosSemanasDespues = new Date(
    Date.now() + 1209600000
  ).toLocaleDateString();
  const datosCliente = [['Nombre:', datos.cliente.nombre]];
  if (datos.cliente.dni) {
    datosCliente.push(['DNI:', `${datos.cliente.dni}`]);
  }

  const tablaProductos: any = [
    [
      { text: 'Producto / Servicio', bold: true },
      { text: 'Cant.', bold: true },
      { text: 'Precio Unit.', bold: true },
      { text: 'Subtotal', bold: true },
    ],
    ...datos.productos.map((p) => [
      p.nombre,
      p.cantidad,
      `$${p.precio.toLocaleString('es-AR')}`,
      `$${(p.cantidad * p.precio).toLocaleString('es-AR')}`,
    ]),
  ];

  tablaProductos.push(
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
      {
        text: `$${datos.propina.toLocaleString('es-AR')}`,
      },
    ],
    [
      { text: 'TOTAL', colSpan: 3, alignment: 'right', bold: true },
      {},
      {},
      { text: `$${datos.total.toLocaleString('es-AR')}`, bold: true },
    ]
  );

  const docDefinition = {
    pageSize: 'A4',
    pageMargins: [20, 20, 20, 20],

    content: [
      {
        table: {
          widths: ['*', 'auto', '*'],
          body: [
            [
              {
                text: 'ORIGINAL',
                alignment: 'center',
                colSpan: 3,
                fontSize: 14,
                bold: true,
              },
              {},
              {},
            ],
          ],
        },
        layout: 'noBorders',
      },

      {
        table: {
          widths: ['*', 80],
          body: [
            [
              [
                { image: logo64, width: 80 },
                {
                  text: 'AMANECER CULINARIO',
                  fontSize: 18,
                  bold: true,
                  margin: [0, 5, 0, 0],
                },
                {
                  text: 'Av. Mitre 750 - Avellaneda, Buenos Aires',
                  fontSize: 10,
                },
              ],
              {
                stack: [
                  { text: 'C', fontSize: 40, alignment: 'center', bold: true },
                  { text: 'COD. 011', fontSize: 10, alignment: 'center' },
                ],
                alignment: 'center',
                margin: [0, 10, 0, 0],
              },
            ],
          ],
        },
      },

      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              [
                { text: 'FACTURA', fontSize: 16, bold: true },
                { text: `Punto de Venta: 0001` },
                {
                  text: `Comp. N°: ${String(datos.idPedido).padStart(4, '0')}`,
                },
                { text: `Fecha: ${fechaActual}` },
              ],
              [
                { text: 'CUIT: 30-71549216-4' },
                { text: 'Ingresos Brutos: EXENTO' },
                { text: 'Fecha Inicio Actividades: 18/08/2025' },
              ],
            ],
          ],
        },
        margin: [0, 10, 0, 10],
      },

      { text: 'Datos del Cliente', bold: true, margin: [0, 10, 0, 5] },

      {
        table: {
          widths: ['auto', '*'],
          body: datosCliente,
        },
        layout: 'lightHorizontalLines',
      },

      { text: 'Detalle', bold: true, margin: [0, 15, 0, 5] },

      {
        table: {
          widths: ['*', 'auto', 'auto', 'auto'],
          body: tablaProductos,
        },
        layout: 'lightHorizontalLines',
      },

      {
        text: '\nComprobante autorizado. No válido como crédito fiscal.',
        alignment: 'center',
        fontSize: 10,
        italics: true,
        margin: [0, 20, 0, 0],
      },

      {
        text: `CAE Nº: 72244086621337     -     Vto: ${dosSemanasDespues}`,
        alignment: 'right',
        margin: [0, 10, 0, 0],
      },
    ],
  };

  return new Promise((resolve) => {
    // @ts-ignore
    const pdfDoc = pdfMake.createPdf(docDefinition);
    pdfDoc.getBlob((blob) => resolve(blob));
  });
}

export { crearFacturaPDF };
