import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import api from '../../lib/api';
import ProductoForm from './ProductoForm';

export default function ProductosList() {
  const [productos, setProductos] = useState([]);
  const [editingProducto, setEditingProducto] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [productoDesactivar, setProductoDesactivar] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    try {
      const res = await api.get('productos/');
      setProductos(res.data);
      setLoading(false);
    } catch {
      mostrarToast('error', 'Error cargando productos');
      setLoading(false);
    }
  };

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  const confirmarDesactivar = (producto) => {
    setProductoDesactivar(producto);
    setShowModal(true);
  };

  const desactivarProducto = async () => {
    if (!productoDesactivar) return;
    try {
      // En lugar de eliminar, actualizamos el campo activo a false
      await api.patch(`productos/${productoDesactivar.id}/`, { activo: false });
      setShowModal(false);
      setProductoDesactivar(null);
      fetchProductos(); // Recargar la lista
      mostrarToast('success', 'Producto desactivado con éxito');
    } catch {
      mostrarToast('error', 'Error desactivando producto');
    }
  };

  const onEdit = (producto) => {
    setEditingProducto(producto);
    setShowForm(true);
  };

  const onNuevo = () => {
    setEditingProducto(null);
    setShowForm(true);
  };

  const onFormClose = (guardadoExito) => {
    setShowForm(false);
    if (guardadoExito) {
      fetchProductos();
      mostrarToast('success', `Producto ${editingProducto ? 'actualizado' : 'creado'} con éxito`);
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

  if (loading) {
    return (
      <View className="flex justify-center items-center h-64">
        <Text>Cargando productos...</Text>
      </View>
    );
  }

  // Filtrar solo productos activos
  const productosActivos = productos.filter(p => p.activo !== false);

  return (
    <View className="bg-white rounded-xl p-6 w-full">
      {/* Encabezado */}
      <View className="flex flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-gray-800">Gestión de Productos</Text>
        <TouchableOpacity
          onPress={onNuevo}
          className="bg-yellow-400 px-4 py-2 rounded-lg"
        >
          <Text className="text-black font-semibold">Nuevo Producto</Text>
        </TouchableOpacity>
      </View>

      {/* Formulario */}
      {showForm && <ProductoForm producto={editingProducto} onClose={onFormClose} />}

      {/* Lista de productos */}
      <ScrollView className="max-h-96">
        {productosActivos.length === 0 ? (
          <View className="py-8 items-center">
            <Text className="text-gray-500">No hay productos activos</Text>
          </View>
        ) : (
          <View className="divide-y divide-gray-200">
            {productosActivos.map((p) => (
              <View
                key={p.id}
                className="flex flex-row justify-between items-center py-4 px-2"
              >
                <View className="flex-1">
                  <Text className="font-semibold text-gray-800 text-base">{p.nombre}</Text>
                  <View className="flex flex-row flex-wrap gap-2 mt-1">
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">
                      Precio Compra: ${formatPrice(p.precio_compra || 0)}
                    </Text>
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">
                      Precio Venta: ${formatPrice(p.precio_venta || 0)}
                    </Text>
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">
                      Stock: {Number(p.stock || 0)}
                    </Text>
                    {p.codigo && (
                      <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">
                        Código: {p.codigo}
                      </Text>
                    )}
                    <View className={`px-2 py-1 rounded-full ${
                      p.activo ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <Text className={`text-xs ${
                        p.activo ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {p.activo ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
                <View className="flex flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => onEdit(p)}
                    className="bg-blue-500 px-3 py-2 rounded-lg"
                  >
                    <Text className="text-white text-xs">Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => confirmarDesactivar(p)}
                    className="bg-red-500 px-3 py-2 rounded-lg"
                  >
                    <Text className="text-white text-xs">Desactivar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal de confirmación */}
      {showModal && (
        <View className="absolute inset-0 bg-black/40 flex items-center justify-center z-10">
          <View className="bg-white rounded-xl p-6 w-5/6 max-w-md">
            <Text className="text-lg font-semibold text-gray-800 mb-4">Desactivar Producto</Text>
            <Text className="text-gray-600 mb-6">
              ¿Seguro que quieres desactivar <Text className="font-semibold">{productoDesactivar?.nombre}</Text>?
            </Text>
            <View className="flex flex-row justify-end gap-3">
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
              >
                <Text className="text-gray-700">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={desactivarProducto}
                className="px-4 py-2 rounded-lg bg-red-500"
              >
                <Text className="text-white font-semibold">Desactivar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Toast de notificación */}
      {toast && (
        <View
          className={`absolute bottom-6 right-6 px-4 py-3 rounded-lg shadow-lg ${
            toast.tipo === 'success' ? 'bg-green-500' : 'bg-red-500'
          }`}
        >
          <Text className="text-white font-semibold">{toast.mensaje}</Text>
        </View>
      )}
    </View>
  );
}