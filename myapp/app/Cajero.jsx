import { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Caja() {
  const [pedidos, setPedidos] = useState([]);
  const [pedidoDetalles, setPedidoDetalles] = useState({});
  const [loading, setLoading] = useState(true);
  const [estadisticas, setEstadisticas] = useState({
    mesasOcupadas: 0,
    mesasDisponibles: 0,
    pedidosPendientes: 0,
    pedidosPreparando: 0,
    totalFacturas: 0,
    totalPorCobrar: 0
  });

  useEffect(() => {
    fetchPedidos();
    fetchEstadisticas();
  }, []);

  const fetchPedidos = async () => {
    try {
      // Solo los pedidos SERVIDOS listos para cobrar
      const res = await api.get('pedidos/?estado=servido');
      setPedidos(res.data);
      
      // Calcular total por cobrar
      const totalPorCobrar = res.data.reduce((total, pedido) => {
        return total + (parseFloat(pedido.total) || 0);
      }, 0);
      
      setEstadisticas(prev => ({
        ...prev,
        totalPorCobrar
      }));
      
      setLoading(false);
    } catch {
      alert('Error cargando pedidos');
    }
  };

  const fetchEstadisticas = async () => {
    try {
      // Obtener todas las mesas
      const mesasRes = await api.get('mesas/');
      const mesasOcupadas = mesasRes.data.filter(mesa => mesa.estado === 'ocupada').length;
      const mesasDisponibles = mesasRes.data.filter(mesa => mesa.estado === 'libre').length;
      
      // Obtener pedidos pendientes
      const pendientesRes = await api.get('pedidos/?estado=pendiente');
      const pedidosPendientes = pendientesRes.data.length;
      
      // Obtener pedidos en preparación
      const preparandoRes = await api.get('pedidos/?estado=preparando');
      const pedidosPreparando = preparandoRes.data.length;
      
      // Obtener total de facturas (pedidos cerrados)
      const facturasRes = await api.get('pedidos/?estado=cerrado');
      const totalFacturas = facturasRes.data.reduce((total, pedido) => {
        return total + (parseFloat(pedido.total) || 0);
      }, 0);
      
      setEstadisticas(prev => ({
        ...prev,
        mesasOcupadas,
        mesasDisponibles,
        pedidosPendientes,
        pedidosPreparando,
        totalFacturas
      }));
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  };

  const fetchDetalles = async (pedidoId) => {
    try {
      const res = await api.get(`pedidos/${pedidoId}/`);
      setPedidoDetalles(prev => ({ ...prev, [pedidoId]: res.data.detalles }));
    } catch {
      alert('Error cargando detalles');
    }
  };

  const cobrarPedido = async (pedido) => {
    try {
      // 1. Obtener detalles completos del pedido
    const resDetalles = await api.get(`pedidos/${pedido.id}/`);
    const detalles = resDetalles.data.detalles;

    // 2. Actualizar stock para cada producto en los detalles
    for (const detalle of detalles) {
      // Obtener producto actual
      const productoRes = await api.get(`productos/${detalle.producto}/`);
      const productoActual = productoRes.data;
      
      // Calcular nuevo stock
      const nuevoStock = productoActual.stock - detalle.cantidad;
      
      // Actualizar el producto
      await api.patch(`productos/${detalle.producto}/`, {
        stock: Math.max(0, nuevoStock) // Asegurar que no sea negativo
      });
    }

    // 3. Cambiar estado a cerrado
    await api.patch(`pedidos/${pedido.id}/`, { estado: 'cerrado' });
    
    // 4. Liberar mesa
    await api.patch(`mesas/${pedido.mesa}/`, { estado: 'libre' });
    
    // Recargar datos
    fetchPedidos();
    fetchEstadisticas();
    } catch {
      alert('Error cobrando pedido');
    }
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
        <h2 className="text-2xl font-bold text-gray-800">Caja - Pedidos Listos</h2>
        <p className="text-gray-600 text-sm">Sistema de cobro y gestión de pagos</p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 p-4 bg-white shadow-sm">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Mesas Ocupadas</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">{estadisticas.mesasOcupadas}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <span className="text-red-600">🪑</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Mesas Disponibles</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">{estadisticas.mesasDisponibles}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <span className="text-green-600">✅</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Pedidos Pendientes</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">{estadisticas.pedidosPendientes}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
              <span className="text-yellow-600">⏰</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">En Preparación</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">{estadisticas.pedidosPreparando}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <span className="text-orange-600">👨‍🍳</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Total Facturado</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">
                ${estadisticas.totalFacturas.toFixed(2)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <span className="text-green-600">💰</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Por Cobrar</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">
                ${estadisticas.totalPorCobrar.toFixed(2)}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600">💵</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de pedidos listos para cobrar */}
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Pedidos Listos para Cobrar</h3>
        
        {pedidos.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-gray-500">No hay pedidos listos para cobrar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {pedidos.map((pedido) => (
              <div key={pedido.id} className="bg-white shadow rounded-lg p-4 flex flex-col">
                <div className="mb-3">
                  <h3 className="text-lg font-bold mb-1">Mesa {pedido.mesa_numero}</h3>
                  <span className="inline-block px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                    SERVIDO
                  </span>
                  <p className="text-gray-500 text-xs mt-1">
                    Total: ${parseFloat(pedido.total || 0).toFixed(2)}
                  </p>
                </div>

                {/* Detalles del pedido */}
                <div className="max-h-32 overflow-auto bg-gray-50 p-3 rounded-lg mb-3">
                  <h4 className="font-semibold text-sm mb-2">Detalles:</h4>
                  {!pedidoDetalles[pedido.id] && (
                    <button
                      onClick={() => fetchDetalles(pedido.id)}
                      className="px-2 py-1 rounded bg-blue-400 text-white text-xs font-semibold hover:bg-blue-500 mb-2"
                    >
                      Ver detalles
                    </button>
                  )}
                  {pedidoDetalles[pedido.id] && pedidoDetalles[pedido.id].length === 0 && (
                    <p className="text-gray-500 text-sm">No hay productos</p>
                  )}
                  {pedidoDetalles[pedido.id] && pedidoDetalles[pedido.id].map(d => (
                    <div key={d.id} className="flex justify-between text-sm mb-1 pb-1 border-b border-gray-200 last:border-0">
                      <span>{d.producto_nombre} x {d.cantidad}</span>
                      <span>${d.subtotal}</span>
                    </div>
                  ))}
                </div>

                {/* Botón cobrar */}
                <button
                  onClick={() => cobrarPedido(pedido)}
                  className="w-full py-2 rounded-lg bg-yellow-400 font-semibold hover:bg-yellow-500 mt-auto"
                >
                  Cobrar y liberar mesa
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}