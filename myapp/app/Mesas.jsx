import { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Mesas() {
  const [mesas, setMesas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalMesa, setModalMesa] = useState(null);
  const [pedidoActual, setPedidoActual] = useState(null);
  const [pedidoDetalles, setPedidoDetalles] = useState([]);
  const [productos, setProductos] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    fetchMesas();
    fetchProductos();
  }, []);

  const fetchMesas = async () => {
    try {
      const res = await api.get('mesas/');
      setMesas(res.data);
      setLoading(false);
    } catch {
      alert('Error cargando mesas');
    }
  };

  const fetchProductos = async () => {
    try {
      const res = await api.get('productos/');
      // Filtrar productos con stock mayor a 0 y productos activos
      const productosDisponibles = res.data.filter(producto => producto.activo !== false);
      setProductos(productosDisponibles);
    } catch {
      alert('Error cargando productos');
    }
  };

  const mostrarMensaje = (text) => {
    setMensaje(text);
    setTimeout(() => setMensaje(''), 3000);
  };

  const toggleOcuparMesa = async (mesa) => {
    setModalMesa(mesa);
    if (mesa.estado === 'libre') {
      setPedidoActual(null);
      setPedidoDetalles([]);
    } else {
      try {
        const res = await api.get(`pedidos/?mesa=${mesa.id}&estado=pendiente`);
        const pedidoExistente = res.data[0];
        if (pedidoExistente) {
          setPedidoActual(pedidoExistente);
          setPedidoDetalles(pedidoExistente.detalles || []);
        }
      } catch {
        alert('Error cargando pedido de la mesa');
      }
    }
  };

  const cambiarEstadoMesa = async (mesa, nuevoEstado) => {
    try {
      await api.patch(`mesas/${mesa.id}/`, { estado: nuevoEstado });
      fetchMesas();
      if (nuevoEstado === 'libre') {
        setModalMesa(null);
        setPedidoActual(null);
        setPedidoDetalles([]);
      }
    } catch {
      alert('Error actualizando estado');
    }
  };

  const crearPedido = async () => {
    if (!modalMesa) return;
    try {
      const res = await api.post('pedidos/', { mesa: modalMesa.id, estado: 'pendiente' });
      setPedidoActual(res.data);
      setPedidoDetalles([]);
      cambiarEstadoMesa(modalMesa, 'ocupada');
      mostrarMensaje(`Pedido creado para Mesa ${modalMesa.numero}`);
    } catch {
      alert('Error creando pedido');
    }
  };

  const agregarProducto = async () => {
    if (!pedidoActual || !pedidoActual.id) {
      mostrarMensaje('Primero crea un pedido');
      return;
    }
    if (!productoSeleccionado) {
      mostrarMensaje('Selecciona un producto');
      return;
    }
    try {
      const res = await api.post('detalles/', {
        pedido: pedidoActual.id,
        producto: productoSeleccionado,
        cantidad: cantidad
      });
      mostrarMensaje('Producto agregado');
      fetchDetallesPedido(pedidoActual.id);
    } catch {
      alert('Error agregando producto');
    }
  };

  const eliminarProducto = async (detalleId) => {
    try {
      await api.delete(`detalles/${detalleId}/`);
      mostrarMensaje('Producto eliminado');
      fetchDetallesPedido(pedidoActual.id);
    } catch {
      alert('Error eliminando producto');
    }
  };

  const fetchDetallesPedido = async (pedidoId) => {
    try {
      const res = await api.get(`pedidos/${pedidoId}/`);
      setPedidoDetalles(res.data.detalles);
    } catch {
      alert('Error cargando detalles');
    }
  };

  const calcularTotal = () => {
    return pedidoDetalles.reduce((acc, item) => acc + Number(item.subtotal), 0);
  };

  if (loading)
    return (
      <div className="flex justify-center items-center" style={{ height: 'calc(100vh - 60px)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );

  return (
    <div className="flex flex-col bg-gray-100" style={{ height: 'calc(100vh - 60px)' }}>
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Mesas</h2>
        <p className="text-gray-600 text-sm">Administra las mesas y sus pedidos</p>
      </div>

      {/* Contenido principal con scroll */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {mesas.map((mesa) => (
            <div
              key={mesa.id}
              className="bg-white shadow rounded-lg p-4 flex flex-col justify-between hover:scale-105 transition-transform"
            >
              <div className="mb-3">
                <h3 className="text-xl font-bold mb-2">Mesa {mesa.numero}</h3>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                    mesa.estado === 'libre'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {mesa.estado.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => toggleOcuparMesa(mesa)}
                className={`w-full py-2 rounded-lg font-semibold transition-colors ${
                  mesa.estado === 'libre'
                    ? 'bg-yellow-400 text-black hover:bg-yellow-500'
                    : 'bg-gray-800 text-white hover:bg-gray-900'
                }`}
              >
                {mesa.estado === 'libre' ? 'Ocupar' : 'Ver Pedido'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {modalMesa && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-auto">
            <h3 className="text-xl font-bold mb-4">
              {pedidoActual ? `Pedido Mesa ${modalMesa.numero}` : `Crear Pedido - Mesa ${modalMesa.numero}`}
            </h3>

            {mensaje && (
              <div className="bg-green-200 text-green-800 p-2 rounded mb-2 text-center">
                {mensaje}
              </div>
            )}

            {!pedidoActual && (
              <button
                onClick={crearPedido}
                className="w-full py-2 rounded-lg bg-green-400 font-semibold hover:bg-green-500 mb-4"
              >
                Crear Pedido
              </button>
            )}

            {pedidoActual && (
              <>
                <div className="flex flex-col gap-3 mb-4">
                  <select
                    className="px-3 py-2 rounded-lg border border-gray-300"
                    onChange={e => setProductoSeleccionado(e.target.value)}
                  >
                    <option value="">Selecciona un producto</option>
                    {productos.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} - ${p.precio_venta} - <p className={p.stock > 5 ? "text-green-800" : "text-red-800"}>
                          Stock: {p.stock} unidades
                        </p>
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    value={cantidad}
                    onChange={e => setCantidad(+e.target.value)}
                    className="px-3 py-2 rounded-lg border border-gray-300"
                  />

                  <button
                    onClick={agregarProducto}
                    className="py-2 rounded-lg bg-blue-400 text-white font-semibold hover:bg-blue-500"
                  >
                    Agregar Producto
                  </button>
                </div>

                {/* Detalles del pedido */}
                <div className="mt-4">
                  <h4 className="text-lg font-semibold mb-2">Detalles del Pedido</h4>
                  {pedidoDetalles.length === 0 && <p className="text-gray-500">No hay productos agregados</p>}
                  {pedidoDetalles.map(d => (
                    <div key={d.id} className="p-2 bg-gray-100 rounded-lg flex justify-between items-center mb-2">
                      <span className="text-sm">{d.producto_nombre} x {d.cantidad}</span>
                      <div className="flex gap-2 items-center">
                        <span className="font-semibold text-sm">${d.subtotal}</span>
                        <button
                          onClick={() => eliminarProducto(d.id)}
                          className="text-red-500 font-bold px-2 py-1 rounded hover:bg-red-100"
                        >
                          X
                        </button>
                      </div>
                    </div>
                  ))}
                  {pedidoDetalles.length > 0 && (
                    <div className="mt-2 text-right font-bold border-t pt-2">
                      Total: ${calcularTotal().toFixed(2)}
                    </div>
                  )}
                </div>
              </>
            )}

            <button
              onClick={() => setModalMesa(null)}
              className="mt-4 w-full py-2 rounded-lg bg-gray-300 font-semibold hover:bg-gray-400"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}