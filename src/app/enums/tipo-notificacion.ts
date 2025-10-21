export enum TipoNotificacion {
  NuevoClienteRegistrado = 'nuevoClienteRegistrado',
  ClienteEnListaEspera = 'clienteEnListaEspera',
  ClienteAsignadoAMesa = 'clienteAsignadoAMesa',
  ConsultaCliente = 'consultaCliente',
  RespuestaConsulta = 'respuestaConsulta',
  ClienteHacePedido = 'clienteHacePedido',
  MozoConfirmaPedido = 'mozoConfirmaPedido',
  MozoRechazaPedido = 'mozoRechazaPedido',
  PedidoCompleto = 'pedidoCompleto',
  ClienteSolicitaCuenta = 'clienteSolicitaCuenta',
  ClientePagaCuenta = 'clientePagaCuenta',
  MozoConfirmaPago = 'mozoConfirmaPago',
}
