import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import api from '../../lib/api';

export default function ProductosInactivosList() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductosInactivos();
  }, []);

  const formatPrice = (price) => {
    // El locale 'es-CO' usa el punto para los separadores de miles
    // y la coma para los decimales, y aquí forzamos 0 decimales.
    return new Intl.NumberFormat('es-CO', {
     style: 'decimal',
     minimumFractionDigits: 0,
     maximumFractionDigits: 0,
     }).format(Number(price || 0));
   };

  const fetchProductosInactivos = async () => {
    try {
      const res = await api.get('productos/');
      // Filtrar solo productos inactivos
      const productosInactivos = res.data.filter(p => p.activo === false);
      setProductos(productosInactivos);
      setLoading(false);
    } catch (error) {
      console.error('Error cargando productos inactivos:', error);
      Alert.alert('Error', 'Error cargando productos inactivos');
      setLoading(false);
    }
  };

  const reactivarProducto = async (productoId) => {
    try {
      await api.patch(`productos/${productoId}/`, { activo: true });
      Alert.alert('Éxito', 'Producto reactivado correctamente');
      fetchProductosInactivos(); // Recargar la lista
    } catch (error) {
      console.error('Error reactivando producto:', error);
      Alert.alert('Error', 'Error reactivando producto');
    }
  };

  if (loading) {
    return (
      <View className="flex justify-center items-center h-64">
        <Text>Cargando productos inactivos...</Text>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-xl p-6 w-full">
      <View className="flex flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-gray-800">Productos Inactivos</Text>
        <TouchableOpacity
          onPress={fetchProductosInactivos}
          className="bg-blue-500 px-4 py-2 rounded-lg"
        >
          <Text className="text-white font-semibold">Actualizar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="max-h-96">
        {productos.length === 0 ? (
          <View className="py-8 items-center">
            <Text className="text-gray-500">No hay productos inactivos</Text>
          </View>
        ) : (
          <View className="divide-y divide-gray-200">
            {productos.map((p) => (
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
                    <View className="bg-red-100 px-2 py-1 rounded-full">
                      <Text className="text-red-800 text-xs">Inactivo</Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => reactivarProducto(p.id)}
                  className="bg-green-500 px-3 py-2 rounded-lg"
                >
                  <Text className="text-white text-xs">Reactivar</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}