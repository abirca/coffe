import { useEffect, useState } from 'react';
import api from '../lib/api';

export default function Cocina() {
  const [pedidosPendientes, setPedidosPendientes] = useState([]);
  const [pedidosPreparando, setPedidosPreparando] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarPedidos();
  }, []);

  const cargarPedidos = async () => {
    try {
      setLoading(true);
      // Cargar pedidos pendientes
      const pendientesRes = await api.get('pedidos/?estado=pendiente');
      setPedidosPendientes(pendientesRes.data);
      
      // Cargar pedidos en preparación
      const preparandoRes = await api.get('pedidos/?estado=preparando');
      setPedidosPreparando(preparandoRes.data);
      
      setLoading(false);
    } catch (error) {
      alert('Error cargando pedidos');
      setLoading(false);
    }
  };

  const cambiarEstadoPedido = async (pedido, nuevoEstado) => {
    try {
      await api.patch(`pedidos/${pedido.id}/`, { estado: nuevoEstado });
      
      // Actualizar el estado local inmediatamente para mejor UX
      if (nuevoEstado === 'preparando') {
        setPedidosPendientes(prev => prev.filter(p => p.id !== pedido.id));
        setPedidosPreparando(prev => [...prev, {...pedido, estado: 'preparando'}]);
      } else if (nuevoEstado === 'servido') {
        setPedidosPreparando(prev => prev.filter(p => p.id !== pedido.id));
      }
      
      // Recargar datos para asegurar consistencia
      setTimeout(() => cargarPedidos(), 500);
    } catch {
      alert('Error cambiando estado');
    }
  };

  const calcularTiempoTranscurrido = (creado_en) => {
    if (!creado_en) return 0;
    
    try {
      const ahora = new Date();
      const fechaPedido = new Date(creado_en);
      const diffMs = ahora - fechaPedido;
      const diffMins = Math.round(diffMs / 60000);
      return diffMins;
    } catch (error) {
      console.error("Error calculando tiempo:", error);
      return 0;
    }
  };

  const calcularTiempoPromedio = () => {
    if (pedidosPreparando.length === 0) return 0;
    
    const totalMinutos = pedidosPreparando.reduce((acc, p) => {
      return acc + calcularTiempoTranscurrido(p.creado_en);
    }, 0);
    
    return Math.round(totalMinutos / pedidosPreparando.length);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-gray-100" style={{ height: 'calc(100vh - 60px)' }}>
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Cocina</h2>
        <p className="text-gray-600 text-sm">Monitorea y actualiza el estado de los pedidos</p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-white shadow-sm">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Pedidos Pendientes</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">{pedidosPendientes.length}</h3>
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
              <h3 className="text-2xl font-bold text-gray-800 mt-1">{pedidosPreparando.length}</h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <span className="text-orange-600">👨‍🍳</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Tiempo Promedio</p>
              <h3 className="text-2xl font-bold text-gray-800 mt-1">
                {calcularTiempoPromedio()}<span className="text-sm ml-1">min</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600">⏱️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenedor principal con scroll */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        {/* Sección de Pedidos Pendientes */}
        <div className="flex-1 flex flex-col bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center">
              <h3 className="text-xl font-bold text-gray-800 mr-3">Pedidos Pendientes</h3>
              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-semibold">
                {pedidosPendientes.length} pedidos
              </span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            {pedidosPendientes.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <p className="text-gray-500">No hay pedidos pendientes</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {pedidosPendientes.map((pedido) => (
                  <div key={pedido.id} className="bg-white border-l-4 border-yellow-400 rounded-lg shadow-sm p-4">
                    <div className="mb-3">
                      <h3 className="text-lg font-bold mb-1">Mesa {pedido.mesa_numero}</h3>
                      <span className="inline-block px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                        PENDIENTE
                      </span>
                      <p className="text-gray-500 text-xs mt-1">
                        Hace {calcularTiempoTranscurrido(pedido.creado_en)} min
                      </p>
                    </div>

                    <div className="mb-3">
                      <button
                        onClick={() => cambiarEstadoPedido(pedido, 'preparando')}
                        className="w-full py-2 rounded-lg bg-orange-400 text-white font-semibold hover:bg-orange-500 transition-colors"
                      >
                        Marcar Preparando
                      </button>
                    </div>

                    <div className="max-h-32 overflow-auto bg-gray-50 p-3 rounded-lg mb-2">
                      <h4 className="font-semibold text-sm mb-2">Detalles:</h4>
                      {pedido.detalles && pedido.detalles.length === 0 ? (
                        <p className="text-gray-500 text-sm">No hay productos</p>
                      ) : (
                        pedido.detalles && pedido.detalles.map(d => (
                          <div key={d.id} className="flex justify-between text-sm mb-2 pb-2 border-b border-gray-200 last:border-0">
                            <span className="flex-1">{d.producto_nombre || `Producto #${d.producto}`} x {d.cantidad}</span>
                            <span className="font-medium">${d.subtotal}</span>
                          </div>
                        ))
                      )}
                    </div>

                    {pedido.detalles && pedido.detalles.length > 0 && (
                      <div className="text-right font-bold text-sm border-t pt-2">
                        Total: ${pedido.total || pedido.detalles.reduce((acc, item) => acc + Number(item.subtotal), 0).toFixed(2)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sección de Pedidos en Preparación */}
        <div className="flex-1 flex flex-col bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center">
              <h3 className="text-xl font-bold text-gray-800 mr-3">Pedidos en Preparación</h3>
              <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-semibold">
                {pedidosPreparando.length} pedidos
              </span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            {pedidosPreparando.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <p className="text-gray-500">No hay pedidos en preparación</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {pedidosPreparando.map((pedido) => (
                  <div key={pedido.id} className="bg-white border-l-4 border-orange-400 rounded-lg shadow-sm p-4">
                    <div className="mb-3">
                      <h3 className="text-lg font-bold mb-1">Mesa {pedido.mesa_numero}</h3>
                      <span className="inline-block px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                        PREPARANDO
                      </span>
                      <p className="text-gray-500 text-xs mt-1">
                        Hace {calcularTiempoTranscurrido(pedido.creado_en)} min
                      </p>
                    </div>

                    <div className="mb-3">
                      <button
                        onClick={() => cambiarEstadoPedido(pedido, 'servido')}
                        className="w-full py-2 rounded-lg bg-green-500 text-white font-semibold hover:bg-green-600 transition-colors"
                      >
                        Marcar Servido
                      </button>
                    </div>

                    <div className="max-h-32 overflow-auto bg-gray-50 p-3 rounded-lg mb-2">
                      <h4 className="font-semibold text-sm mb-2">Detalles:</h4>
                      {pedido.detalles && pedido.detalles.length === 0 ? (
                        <p className="text-gray-500 text-sm">No hay productos</p>
                      ) : (
                        pedido.detalles && pedido.detalles.map(d => (
                          <div key={d.id} className="flex justify-between text-sm mb-2 pb-2 border-b border-gray-200 last:border-0">
                            <span className="flex-1">{d.producto_nombre || `Producto #${d.producto}`} x {d.cantidad}</span>
                            <span className="font-medium">${d.subtotal}</span>
                          </div>
                        ))
                      )}
                    </div>

                    {pedido.detalles && pedido.detalles.length > 0 && (
                      <div className="text-right font-bold text-sm border-t pt-2">
                        Total: ${pedido.total || pedido.detalles.reduce((acc, item) => acc + Number(item.subtotal), 0).toFixed(2)}
                      </div>
                    )}

                    <div className="mt-3 bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Tiempo estimado: <span className="font-medium">5-7 min</span></p>
                      <div className="w-full bg-gray-200 h-2 rounded-full">
                        <div 
                          className="bg-orange-400 h-2 rounded-full transition-all duration-300" 
                          style={{
                            width: `${Math.min(100, (calcularTiempoTranscurrido(pedido.creado_en) / 15) * 100)}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}