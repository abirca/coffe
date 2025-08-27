import React, { useRef } from 'react';

export default function ImprimirPedido({ pedido }) {
  const ref = useRef();

  const imprimir = () => {
    const content = ref.current.innerHTML;
    const ventana = window.open('', 'PRINT', 'height=600,width=400');
    ventana.document.write(`
      <html>
        <head>
          <title>Ticket Pedido #${pedido.id}</title>
          <style>
            @media print {
              body {
                width: 300px; /* 80mm approx */
                font-family: monospace;
                font-size: 12px;
                margin: 0;
                padding: 5px;
              }
              .ticket {
                width: 100%;
              }
              table {
                width: 100%;
                border-collapse: collapse;
              }
              td, th {
                padding: 4px 0;
              }
              hr {
                border: 1px dashed #000;
                margin: 8px 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="ticket">
            ${content}
          </div>
        </body>
      </html>
    `);
    ventana.document.close();
    ventana.focus();
    ventana.print();
    ventana.close();
  };

  return (
    <div>
      <div ref={ref}>
        <h3 style={{textAlign: 'center'}}>Coffe Restaurante</h3>
        <p>Pedido #: {pedido.id}</p>
        <p>Mesa: {pedido.mesa_numero}</p>
        <p>Fecha: {new Date(pedido.creado_en).toLocaleString()}</p>
        <hr />
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cant.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {pedido.detalles.map(d => (
              <tr key={d.id}>
                <td>{d.producto_nombre}</td>
                <td style={{textAlign: 'center'}}>{d.cantidad}</td>
                <td style={{textAlign: 'right'}}>${d.subtotal.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <hr />
        <p style={{textAlign: 'right'}}>Total: ${pedido.detalles.reduce((a,b) => a + b.subtotal, 0).toFixed(2)}</p>
        <p style={{textAlign: 'center'}}>¡Gracias por su compra!</p>
      </div>

      <button onClick={imprimir}>Imprimir Ticket</button>
    </div>
  );
}
