import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, FlatList } from 'react-native';
import api from '../../lib/api';

export default function PedidoForm({ pedido, onClose }) {
  const [mesaId, setMesaId] = useState('');
  const [mesaNumero, setMesaNumero] = useState('');
  const [cliente, setCliente] = useState('');
  const [estado, setEstado] = useState('pendiente');
  const [detalles, setDetalles] = useState([]);
  const [detallesOriginales, setDetallesOriginales] = useState([]);
  const [productos, setProductos] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState('1');
  const [showProductosModal, setShowProductosModal] = useState(false);
  const [showMesasModal, setShowMesasModal] = useState(false);
  const [showEstadosModal, setShowEstadosModal] = useState(false);
  const [searchProducto, setSearchProducto] = useState('');
  const [searchMesa, setSearchMesa] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [pedidoId, setPedidoId] = useState(null);

  const estados = ['pendiente', 'preparando', 'servido', 'cerrado', 'cancelado'];

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    cargarProductos();
    cargarMesas();
    
    if (pedido) {
      setPedidoId(pedido.id);
      setMesaId(pedido.mesa || '');
      setMesaNumero(pedido.mesa_numero?.toString() || '');
      setCliente(pedido.cliente || '');
      setEstado(pedido.estado || 'pendiente');
      
      // Asegurarse de que los detalles tengan valores numéricos correctos
      const detallesFormateados = pedido.detalles?.map(detalle => ({
        ...detalle,
        id: detalle.id,
        producto: detalle.producto,
        producto_nombre: detalle.producto_nombre,
        cantidad: Number(detalle.cantidad) || 0,
        precio_unitario: Number(detalle.precio_unitario) || Number(detalle.producto_precio) || 0,
        subtotal: Number(detalle.subtotal) || 0
      })) || [];
      
      setDetalles(detallesFormateados);
      setDetallesOriginales(detallesFormateados);
    }
  }, [pedido]);

  const cargarProductos = async () => {
    try {
      const response = await api.get('productos/');
      setProductos(response.data.filter(p => p.activo));
    } catch (error) {
      console.error('Error cargando productos:', error);
      mostrarToast('error', 'Error cargando productos');
    }
  };

  const cargarMesas = async () => {
    try {
      const response = await api.get('mesas/');
      setMesas(response.data.filter(m => m.disponible));
    } catch (error) {
      console.error('Error cargando mesas:', error);
      mostrarToast('error', 'Error cargando mesas');
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    
    if (!mesaId) nuevosErrores.mesa = 'La mesa es obligatoria';
    if (detalles.length === 0) nuevosErrores.detalles = 'Debe agregar al menos un producto';
    
    setErrors(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const agregarProducto = () => {
    if (!productoSeleccionado || !cantidad || parseInt(cantidad) <= 0) {
      mostrarToast('error', 'Seleccione un producto y cantidad válida');
      return;
    }

    // Asegurarse de que los valores sean números
    const precio = Number(productoSeleccionado.precio_venta) || 0;
    const cant = Number(cantidad) || 0;
    const subtotal = precio * cant;

    // Verificar si el producto ya está en los detalles
    const existeIndex = detalles.findIndex(d => d.producto === productoSeleccionado.id);
    
    if (existeIndex >= 0) {
      // Actualizar cantidad si ya existe - MANTENIENDO EL ID ORIGINAL
      const nuevosDetalles = [...detalles];
      const detalleExistente = { ...nuevosDetalles[existeIndex] };
      
      detalleExistente.cantidad += cant;
      detalleExistente.subtotal = detalleExistente.cantidad * detalleExistente.precio_unitario;
      
      // Mantener todas las propiedades originales incluyendo el ID
      nuevosDetalles[existeIndex] = {
        ...detalleExistente,
        // No sobrescribimos el ID ni otras propiedades que puedan existir
      };
      
      setDetalles(nuevosDetalles);
    } else {
      // Agregar nuevo producto
      const nuevoDetalle = {
        producto: productoSeleccionado.id,
        producto_nombre: productoSeleccionado.nombre,
        cantidad: cant,
        precio_unitario: precio,
        subtotal: subtotal
        // No incluimos ID para nuevos productos (se generará en el backend)
      };

      setDetalles([...detalles, nuevoDetalle]);
    }
    
    setProductoSeleccionado(null);
    setCantidad('1');
    setSearchProducto('');
    setShowProductosModal(false);
  };

  const eliminarDetalle = async (detalle, index) => {
    try {
      
      // Eliminar el detalle de la lista local
      const nuevosDetalles = [...detalles];
      nuevosDetalles.splice(index, 1);
      setDetalles(nuevosDetalles);
      
    } catch (error) {
      console.error('Error eliminando detalle:', error);
      mostrarToast('error', 'Error eliminando producto del pedido');
    }
  };

  const calcularTotal = () => {
    return detalles.reduce((total, detalle) => {
      const subtotal = Number(detalle.subtotal) || 0;
      return total + subtotal;
    }, 0);
  };

  const formatPrice = (price) => {
    const numero = Number(price) || 0;
    return new Intl.NumberFormat('es-CO', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numero);
  };

  const handleSubmit = async () => {
    if (!validarFormulario()) return;
    
    setLoading(true);
    
    try {
      const data = {
        mesa: parseInt(mesaId),
        cliente: cliente.trim(),
        estado,
        total: calcularTotal()
      };

      if (pedidoId) {
        // Modo edición: actualizar pedido existente
        await api.patch(`pedidos/${pedidoId}/`, data);
        
        // Gestionar detalles de forma optimizada
        await gestionarDetallesEdicion();
        
        mostrarToast('success', 'Pedido actualizado correctamente');
      } else {
        // Modo nuevo: crear nuevo pedido
        const res = await api.post('pedidos/', data);
        const nuevoPedidoId = res.data.id;
        
        // Crear los detalles del pedido
        for (const detalle of detalles) {
          await api.post('detalles/', {
            pedido: nuevoPedidoId,
            producto: detalle.producto,
            cantidad: detalle.cantidad,
            precio_unitario: detalle.precio_unitario
          });
        }
        
        // Marcar mesa como ocupada
        await api.patch(`mesas/${data.mesa}/`, { estado: 'ocupada' });
        
        mostrarToast('success', 'Pedido creado correctamente');
      }
      
      onClose(true);
    } catch (error) {
      console.error('Error guardando pedido:', error);
      mostrarToast('error', 'Error guardando pedido');
    } finally {
      setLoading(false);
    }
  };

  const gestionarDetallesEdicion = async () => {
    // Identificar detalles a eliminar (están en originales pero no en los actuales)
    const detallesAEliminar = detallesOriginales.filter(
      original => !detalles.some(actual => actual.id === original.id)
    );
    
    // Identificar detalles a agregar (no tienen ID)
    const detallesAAgregar = detalles.filter(detalle => !detalle.id);
    
    // Identificar detalles a actualizar (tienen ID y han cambiado)
    const detallesAActualizar = detalles.filter(detalle => {
      if (!detalle.id) return false; // Los nuevos se manejan por separado
      
      const original = detallesOriginales.find(d => d.id === detalle.id);
      if (!original) return false;
      
      return (
        original.cantidad !== detalle.cantidad ||
        original.precio_unitario !== detalle.precio_unitario
      );
    });
    
    // Eliminar detalles
    for (const detalle of detallesAEliminar) {
      await api.delete(`detalles/${detalle.id}/`);
    }
    
    // Agregar nuevos detalles
    for (const detalle of detallesAAgregar) {
      await api.post('detalles/', {
        pedido: pedidoId,
        producto: detalle.producto,
        cantidad: detalle.cantidad,
        precio_unitario: detalle.precio_unitario
      });
    }
    
    // Actualizar detalles modificados
    for (const detalle of detallesAActualizar) {
      await api.patch(`detalles/${detalle.id}/`, {
        cantidad: detalle.cantidad,
        precio_unitario: detalle.precio_unitario
      });
    }
  };

  const productosFiltrados = productos.filter(p => 
    p.nombre.toLowerCase().includes(searchProducto.toLowerCase())
  );

  const mesasFiltradas = mesas.filter(m => 
    m.numero.toString().includes(searchMesa)
  );

  return (
    <View className="bg-white border border-gray-200 rounded-xl p-6 mb-4 shadow-sm">
      <Text className="text-xl font-semibold text-gray-800 mb-4">
        {pedidoId ? 'Editar Pedido' : 'Nuevo Pedido'}
      </Text>

      <ScrollView className="max-h-96">
        <View className="space-y-4">
          {/* Seleccionar Mesa */}
          <View>
            <TouchableOpacity 
              className={`border ${errors.mesa ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 flex-row justify-between items-center`}
              onPress={() => setShowMesasModal(true)}
              disabled={!!pedidoId}
            >
              <Text className={mesaNumero ? "text-black" : "text-gray-400"}>
                {mesaNumero ? `Mesa ${mesaNumero}` : "Seleccionar Mesa *"}
              </Text>
              <Text className="text-gray-400">▼</Text>
            </TouchableOpacity>
            {errors.mesa && <Text className="text-red-500 text-xs mt-1">{errors.mesa}</Text>}
          </View>
          
          {/* Cliente */}
          <View>
            <TextInput
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Numero del Whatsapp (opcional)"
              value={cliente}
              onChangeText={setCliente}
              keyboardType="numeric"
            />
          </View>
          
          {/* Estado */}
          <View>
            <TouchableOpacity 
              className="border border-gray-300 rounded-lg p-3 flex-row justify-between items-center"
              onPress={() => setShowEstadosModal(true)}
            >
              <Text className="text-black">
                {estado.charAt(0).toUpperCase() + estado.slice(1)}
              </Text>
              <Text className="text-gray-400">▼</Text>
            </TouchableOpacity>
          </View>
          
          {/* Agregar Productos */}
          <View>
            <TouchableOpacity 
              className="border border-gray-300 rounded-lg p-3 flex-row justify-between items-center"
              onPress={() => setShowProductosModal(true)}
            >
              <Text className="text-gray-400">Agregar Productos</Text>
              <Text className="text-gray-400">+</Text>
            </TouchableOpacity>
            {errors.detalles && <Text className="text-red-500 text-xs mt-1">{errors.detalles}</Text>}
          </View>
          
          {/* Lista de Productos */}
          {detalles.length > 0 && (
            <View className="border border-gray-200 rounded-lg p-3">
              <Text className="font-semibold text-gray-700 mb-2">Productos:</Text>
              {detalles.map((detalle, index) => (
                <View key={index} className="flex-row justify-between items-center py-2 border-b border-gray-100">
                  <View className="flex-1">
                    <Text className="font-medium">{detalle.producto_nombre}</Text>
                    <Text className="text-gray-500">Cantidad: {detalle.cantidad}</Text>
                    <Text className="text-gray-500">Precio: ${formatPrice(detalle.precio_unitario)}</Text>
                  </View>
                  <Text className="font-semibold">${formatPrice(detalle.subtotal)}</Text>
                  <TouchableOpacity 
                    onPress={() => eliminarDetalle(detalle, index)}
                    className="ml-2 p-2 bg-red-100 rounded-full"
                  >
                    <Text className="text-red-600">✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <View className="flex-row justify-between items-center pt-2 mt-2 border-t border-gray-200">
                <Text className="font-bold">Total:</Text>
                <Text className="font-bold">${formatPrice(calcularTotal())}</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Botones */}
      <View className="flex flex-row justify-end gap-2 mt-6">
        <TouchableOpacity
          onPress={() => onClose(false)}
          className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
        >
          <Text className="text-gray-700 font-medium">Cancelar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-yellow-400"
        >
          <Text className="text-black font-semibold">{loading ? 'Guardando...' : 'Guardar'}</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de Productos */}
      <Modal
        visible={showProductosModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProductosModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/70 p-4">
          <View className="bg-white w-full max-w-md rounded-xl p-6">
            <Text className="text-xl font-semibold text-gray-800 mb-4">Seleccionar Producto</Text>
            
            {/* Buscador de Productos */}
            <TextInput
              className="border border-gray-300 rounded-lg p-3 mb-4"
              placeholder="Buscar producto..."
              value={searchProducto}
              onChangeText={setSearchProducto}
            />
            
            {/* Lista de Productos */}
            <FlatList
              data={productosFiltrados}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setProductoSeleccionado(item)}
                  className={`p-3 border-b border-gray-200 ${productoSeleccionado?.id === item.id ? 'bg-yellow-50' : ''}`}
                >
                  <Text className="text-gray-800 font-medium">{item.nombre}</Text>
                  <Text className="text-gray-500">${formatPrice(item.precio_venta)}</Text>
                </TouchableOpacity>
              )}
              className="max-h-48 mb-4"
            />
            
            {/* Cantidad */}
            {productoSeleccionado && (
              <View className="mb-4">
                <Text className="font-medium text-gray-700 mb-2">Cantidad:</Text>
                <TextInput
                  keyboardType="numeric"
                  className="border border-gray-300 rounded-lg p-3"
                  value={cantidad}
                  onChangeText={setCantidad}
                  placeholder="1"
                />
              </View>
            )}
            
            {/* Botones */}
            <View className="flex-row justify-between gap-3">
              <TouchableOpacity
                onPress={() => {
                  setShowProductosModal(false);
                  setSearchProducto('');
                }}
                className="flex-1 p-3 bg-gray-100 rounded-lg"
              >
                <Text className="text-center text-gray-700 font-medium">Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={agregarProducto}
                disabled={!productoSeleccionado}
                className="flex-1 p-3 bg-yellow-400 rounded-lg"
              >
                <Text className="text-center text-black font-semibold">Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Mesas */}
      <Modal
        visible={showMesasModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMesasModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/70 p-4">
          <View className="bg-white w-full max-w-md rounded-xl p-6">
            <Text className="text-xl font-semibold text-gray-800 mb-4">Seleccionar Mesa</Text>
            
            {/* Buscador de Mesas */}
            <TextInput
              className="border border-gray-300 rounded-lg p-3 mb-4"
              placeholder="Buscar mesa por número..."
              value={searchMesa}
              onChangeText={setSearchMesa}
              keyboardType="numeric"
            />
            
            {/* Lista de Mesas */}
            <FlatList
              data={mesasFiltradas}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setMesaId(item.id);
                    setMesaNumero(item.numero.toString());
                    setShowMesasModal(false);
                    setSearchMesa('');
                  }}
                  className="p-3 border-b border-gray-200"
                >
                  <Text className="text-gray-800 font-medium">Mesa {item.numero}</Text>
                  <Text className="text-gray-500">Capacidad: {item.capacidad} personas - {item.estado}</Text>
                </TouchableOpacity>
              )}
              className="max-h-48 mb-4"
            />
            
            {/* Botón Cerrar */}
            <TouchableOpacity
              onPress={() => {
                setShowMesasModal(false);
                setSearchMesa('');
              }}
              className="p-3 bg-gray-100 rounded-lg"
            >
              <Text className="text-center text-gray-700 font-medium">Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de Estados */}
      <Modal
        visible={showEstadosModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEstadosModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/70 p-4">
          <View className="bg-white w-full max-w-md rounded-xl p-6">
            <Text className="text-xl font-semibold text-gray-800 mb-4">Seleccionar Estado</Text>
            
            {/* Lista de Estados */}
            <FlatList
              data={estados}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setEstado(item);
                    setShowEstadosModal(false);
                  }}
                  className="p-3 border-b border-gray-200"
                >
                  <Text className="text-gray-800 capitalize">{item}</Text>
                </TouchableOpacity>
              )}
              className="max-h-48 mb-4"
            />
            
            {/* Botón Cerrar */}
            <TouchableOpacity
              onPress={() => setShowEstadosModal(false)}
              className="p-3 bg-gray-100 rounded-lg"
            >
              <Text className="text-center text-gray-700 font-medium">Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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