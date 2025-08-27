import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import api from '../../lib/api';

export default function Compras() {
  const [compras, setCompras] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompras();
  }, []);

  const fetchCompras = async () => {
    try {
      const res = await api.get('compras/');
      setCompras(res.data);
      setLoading(false);
    } catch {
      Alert.alert('Error', 'Error cargando compras');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex justify-center items-center h-64">
        <Text>Cargando compras...</Text>
      </View>
    );
  }

  return (
    <View>
      <View className="flex flex-row justify-between items-center mb-4">
        <Text className="text-xl font-bold">Historial de Compras</Text>
        <TouchableOpacity
          onPress={() => {/* Navegar a formulario de nueva compra */}}
          className="bg-blue-500 px-4 py-2 rounded-lg"
        >
          <Text className="text-white">Nueva Compra</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {compras.map((compra) => (
          <View key={compra.id} className="bg-white p-4 rounded-lg shadow-sm mb-3">
            <View className="flex flex-row justify-between items-start">
              <View className="flex-1">
                <Text className="font-bold">Compra #{compra.id}</Text>
                <Text className="text-gray-600">Proveedor: {compra.proveedor_nombre}</Text>
                <Text className="text-gray-600">Fecha: {new Date(compra.fecha).toLocaleDateString()}</Text>
                <Text className="text-gray-600">Total: ${compra.total}</Text>
              </View>
              
              <View className="bg-gray-100 px-2 py-1 rounded">
                <Text className="text-xs text-gray-600">{compra.estado}</Text>
              </View>
            </View>
            
            {/* Detalles de la compra */}
            <View className="mt-3 border-t border-gray-200 pt-2">
              <Text className="font-medium mb-2">Productos:</Text>
              {compra.detalles.map((detalle) => (
                <View key={detalle.id} className="flex flex-row justify-between mb-1">
                  <Text className="text-sm">{detalle.producto_nombre} x {detalle.cantidad}</Text>
                  <Text className="text-sm">${detalle.subtotal}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}