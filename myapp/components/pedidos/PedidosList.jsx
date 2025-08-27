import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import api from '../../lib/api';
import PedidoForm from './PedidoForm';

export default function PedidosList() {
  const [pedidos, setPedidos] = useState([]);
  const [editingPedido, setEditingPedido] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('pendiente');
  const [showModalConfirmacion, setShowModalConfirmacion] = useState(false);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [nuevoEstadoSeleccionado, setNuevoEstadoSeleccionado] = useState('');

  const estados = ['pendiente', 'preparando', 'servido', 'cerrado', 'cancelado'];

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchPedidos();
  }, [filtroEstado]);

  const fetchPedidos = async () => {
    try {
      setLoading(true);
      const res = await api.get(`pedidos/?estado=${filtroEstado}`);
      setPedidos(res.data);
      setLoading(false);
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      mostrarToast('error', 'Error cargando pedidos');
      setLoading(false);
    }
  };

  const cambiarEstadoPedido = async () => {
    if (!pedidoSeleccionado) return;
    
    try {
      await api.patch(`pedidos/${pedidoSeleccionado.id}/`, { estado: nuevoEstadoSeleccionado });
      if(nuevoEstadoSeleccionado==='cerrado' || nuevoEstadoSeleccionado==='cancelado')
        {await api.patch(`mesas/${pedidoSeleccionado.mesa}/`, { estado: 'libre' });}
      mostrarToast('success', `Pedido marcado como ${nuevoEstadoSeleccionado}`);
      setShowModalConfirmacion(false);
      fetchPedidos(); // Recargar la lista
    } catch (error) {
      console.error('Error cambiando estado:', error);
      mostrarToast('error', 'Error cambiando estado del pedido');
    }
  };

  const confirmarCambioEstado = (pedido, nuevoEstado) => {
    setPedidoSeleccionado(pedido);
    setNuevoEstadoSeleccionado(nuevoEstado);
    setShowModalConfirmacion(true);
  };

  const onEdit = (pedido) => {
    setEditingPedido(pedido);
    setShowForm(true);
  };

  const onNuevo = () => {
    setEditingPedido(null);
    setShowForm(true);
  };

  const onFormClose = (refrescar = false) => {
    setShowForm(false);
    if (refrescar) {
      fetchPedidos();
    }
  };

  const formatPrice = (price) => {
    // El locale 'es-CO' usa el punto para los separadores de miles
    // y la coma para los decimales, y aquí forzamos 0 decimales.
    return new Intl.NumberFormat('es-CO', {
     style: 'decimal',
     minimumFractionDigits: 0,
     maximumFractionDigits: 0,
     }).format(Number(price || 0));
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

  const renderPedidoItem = ({ item }) => (
    <View className="border-b border-gray-200 py-4 px-4">
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <Text className="font-bold text-lg">Mesa {item.mesa_numero}</Text>
          {item.cliente && <Text className="text-gray-600">Cliente: {item.cliente}</Text>}
          <View className={`px-2 py-1 rounded-full self-start mt-1 ${
            item.estado === 'pendiente' ? 'bg-yellow-100' :
            item.estado === 'preparando' ? 'bg-orange-100' :
            item.estado === 'servido' ? 'bg-green-100' :
            item.estado === 'cerrado' ? 'bg-blue-100' : 'bg-red-100'
          }`}>
            <Text className={`text-xs font-semibold ${
              item.estado === 'pendiente' ? 'text-yellow-800' :
              item.estado === 'preparando' ? 'text-orange-800' :
              item.estado === 'servido' ? 'text-green-800' :
              item.estado === 'cerrado' ? 'text-blue-800' : 'text-red-800'
            }`}>
              {item.estado.toUpperCase()}
            </Text>
          </View>
          <Text className="text-gray-500 text-xs mt-1">
            Hace {calcularTiempoTranscurrido(item.creado_en)} min
          </Text>
        </View>
        
        <View className="flex-row items-center space-x-2">
          <TouchableOpacity
            onPress={() => onEdit(item)}
            className="bg-yellow-400 px-3 py-2 rounded-lg"
          >
            <Text className="text-black font-medium">Editar</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Detalles del pedido */}
      <View className="mt-3 bg-gray-50 p-3 rounded-lg">
        <Text className="font-semibold text-sm mb-2">Productos:</Text>
        {item.detalles && item.detalles.length === 0 ? (
          <Text className="text-gray-500 text-sm">No hay productos</Text>
        ) : (
          item.detalles && item.detalles.map(d => (
            <View key={d.id} className="flex-row justify-between text-sm mb-2 pb-2 border-b border-gray-200 last:border-0">
              <Text className="flex-1">{d.producto_nombre || `Producto #${d.producto}`} x {d.cantidad}</Text>
              <Text className="font-medium">${formatPrice(d.subtotal)}</Text>
            </View>
          ))
        )}
        
        <View className="flex-row justify-between items-center pt-2 mt-2 border-t border-gray-200">
          <Text className="font-bold">Total:</Text>
          <Text className="font-bold">${formatPrice(item.total)}</Text>
        </View>
      </View>
      
      {/* Acciones según estado */}
      <View className="flex-row justify-between mt-3">
        {item.estado === 'pendiente' && (
          <TouchableOpacity
            onPress={() => confirmarCambioEstado(item, 'preparando')}
            className="bg-orange-400 px-4 py-2 rounded-lg flex-1 mr-2"
          >
            <Text className="text-white font-semibold text-center">Preparar</Text>
          </TouchableOpacity>
        )}
        
        {item.estado === 'preparando' && (
          <TouchableOpacity
            onPress={() => confirmarCambioEstado(item, 'servido')}
            className="bg-green-500 px-4 py-2 rounded-lg flex-1 mr-2"
          >
            <Text className="text-white font-semibold text-center">Servir</Text>
          </TouchableOpacity>
        )}
        
        {item.estado === 'servido' && (
          <TouchableOpacity
            onPress={() => confirmarCambioEstado(item, 'cerrado')}
            className="bg-blue-500 px-4 py-2 rounded-lg flex-1 mr-2"
          >
            <Text className="text-white font-semibold text-center">Cerrar</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          onPress={() => confirmarCambioEstado(item, 'cancelado')}
          className="bg-red-500 px-4 py-2 rounded-lg flex-1"
        >
          <Text className="text-white font-semibold text-center">Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#fbbf24" />
        <Text className="mt-4 text-gray-600">Cargando pedidos...</Text>
      </View>
    );
  }

  return (
    <View className="p-4 bg-gray-50 flex-1">
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-gray-800">Gestión de Pedidos</Text>
        <TouchableOpacity
          onPress={onNuevo}
          className="bg-yellow-400 px-4 py-2 rounded-lg"
        >
          <Text className="text-black font-semibold">Nuevo Pedido</Text>
        </TouchableOpacity>
      </View>

      {/* Filtros por estado */}
      <View className="flex-row mb-4 bg-white rounded-lg shadow-sm p-2">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {estados.map(estadoItem => (
            <TouchableOpacity
              key={estadoItem}
              onPress={() => setFiltroEstado(estadoItem)}
              className={`px-4 py-2 rounded-lg mr-2 ${
                filtroEstado === estadoItem ? 'bg-yellow-400' : 'bg-gray-100'
              }`}
            >
              <Text className={
                filtroEstado === estadoItem ? 'text-black font-semibold' : 'text-gray-700'
              }>
                {estadoItem.charAt(0).toUpperCase() + estadoItem.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {showForm && (

            <PedidoForm pedido={editingPedido} onClose={onFormClose} />

      )}

      <View className="bg-white rounded-xl shadow-sm border border-gray-200">
        <FlatList
          data={pedidos}
          keyExtractor={item => item.id.toString()}
          renderItem={renderPedidoItem}
          ListEmptyComponent={
            <View className="p-6 items-center">
              <Text className="text-gray-500">No hay pedidos {filtroEstado}</Text>
            </View>
          }
        />
      </View>

      {/* Modal de confirmación para cambio de estado */}
      {showModalConfirmacion && (
        <View className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
          <View className="bg-white rounded-xl p-6 w-5/6 max-w-md">
            <Text className="text-lg font-semibold text-gray-800 mb-4">
              Confirmar cambio de estado
            </Text>
            <Text className="text-gray-600 mb-2">
              ¿Estás seguro de que quieres cambiar el estado del pedido de la Mesa {pedidoSeleccionado?.mesa_numero}?
            </Text>
            <Text className="text-gray-600 mb-4">
              De <Text className="font-semibold capitalize">{pedidoSeleccionado?.estado}</Text> a{' '}
              <Text className="font-semibold capitalize">{nuevoEstadoSeleccionado}</Text>
            </Text>
            <View className="flex flex-row justify-end gap-3">
              <TouchableOpacity
                onPress={() => setShowModalConfirmacion(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
              >
                <Text className="text-gray-700">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={cambiarEstadoPedido}
                className="px-4 py-2 rounded-lg bg-yellow-500"
              >
                <Text className="text-white font-semibold">Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Toast de notificación */}
      {toast && (
        <View
          className={`absolute bottom-6 right-6 px-4 py-3 rounded-lg shadow-lg ${
            toast.tipo === 'success' ? 'bg-green-500' : 
            toast.tipo === 'error' ? 'bg-red-500' : 'bg-blue-500'
          }`}
        >
          <Text className="text-white font-semibold">{toast.mensaje}</Text>
        </View>
      )}
    </View>
  );
}