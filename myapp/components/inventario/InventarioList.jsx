import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import api from '../../lib/api';

export default function Inventario() {
  const [productos, setProductos] = useState([]);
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
      Alert.alert('Error', 'Error cargando inventario');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex justify-center items-center h-64">
        <Text>Cargando inventario...</Text>
      </View>
    );
  }

  return (
    <View>
      <View className="flex flex-row justify-between items-center mb-4">
        <Text className="text-xl font-bold">Inventario de Productos</Text>
        <TouchableOpacity
          onPress={fetchProductos}
          className="bg-blue-500 px-4 py-2 rounded-lg"
        >
          <Text className="text-white">Actualizar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {productos.map((producto) => (
          <View key={producto.id} className="bg-gray-50 p-4 rounded-lg mb-3">
            <View className="flex flex-row justify-between items-start">
              <View className="flex-1">
                <Text className="font-bold text-lg">{producto.nombre}</Text>
                <Text className="text-gray-600">Código: {producto.codigo}</Text>
                <Text className="text-gray-600">Stock: {producto.stock || 0} unidades</Text>
                <Text className="text-gray-600">Precio compra: ${producto.precio_compra}</Text>
                <Text className="text-gray-600">Precio venta: ${producto.precio_venta}</Text>
              </View>
              
              <View className={`px-3 py-1 rounded-full ${
                (producto.stock || 0) > 10 
                  ? 'bg-green-100 text-green-800' 
                  : (producto.stock || 0) > 0 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-red-100 text-red-800'
              }`}>
                <Text className="font-semibold">
                  {(producto.stock || 0) > 10 ? 'Disponible' : (producto.stock || 0) > 0 ? 'Bajo Stock' : 'Sin Stock'}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}