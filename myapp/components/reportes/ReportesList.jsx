import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import api from '../../lib/api';

export default function Reportes() {
  const [reporteData, setReporteData] = useState({
    ventasHoy: 0,
    ventasSemana: 0,
    ventasMes: 0,
    productosPopulares: [],
    mesasOcupadas: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportes();
  }, []);

  const fetchReportes = async () => {
    try {
      // Simular datos de reportes
      setReporteData({
        ventasHoy: 1250.75,
        ventasSemana: 8540.25,
        ventasMes: 32500.50,
        productosPopulares: [
          { nombre: 'Café Americano', ventas: 45 },
          { nombre: 'Capuchino', ventas: 38 },
          { nombre: 'Sandwich Club', ventas: 32 },
          { nombre: 'Torta de Chocolate', ventas: 28 },
          { nombre: 'Jugo Natural', ventas: 25 }
        ],
        mesasOcupadas: 8
      });
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex justify-center items-center h-64">
        <Text>Cargando reportes...</Text>
      </View>
    );
  }

  return (
    <View>
      <Text className="text-xl font-bold mb-4">Reportes y Estadísticas</Text>
      
      {/* Resumen de ventas */}
      <View className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Ventas Hoy</Text>
          <Text className="text-2xl font-bold">${reporteData.ventasHoy.toFixed(2)}</Text>
        </View>
        
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Ventas Esta Semana</Text>
          <Text className="text-2xl font-bold">${reporteData.ventasSemana.toFixed(2)}</Text>
        </View>
        
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Ventas Este Mes</Text>
          <Text className="text-2xl font-bold">${reporteData.ventasMes.toFixed(2)}</Text>
        </View>
      </View>

      {/* Productos populares */}
      <View className="bg-white p-4 rounded-lg shadow mb-6">
        <Text className="text-lg font-bold mb-3">Productos Más Populares</Text>
        <View>
          {reporteData.productosPopulares.map((producto, index) => (
            <View key={index} className="flex flex-row justify-between py-2 border-b border-gray-100 last:border-0">
              <Text>{producto.nombre}</Text>
              <Text className="font-medium">{producto.ventas} ventas</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Otras estadísticas */}
      <View className="bg-white p-4 rounded-lg shadow">
        <Text className="text-lg font-bold mb-3">Estadísticas Generales</Text>
        <View className="flex flex-row justify-between py-2">
          <Text>Mesas Ocupadas Actualmente</Text>
          <Text className="font-medium">{reporteData.mesasOcupadas}</Text>
        </View>
        <View className="flex flex-row justify-between py-2 border-t border-gray-100">
          <Text>Pedidos Pendientes</Text>
          <Text className="font-medium">12</Text>
        </View>
        <View className="flex flex-row justify-between py-2 border-t border-gray-100">
          <Text>Pedidos en Preparación</Text>
          <Text className="font-medium">8</Text>
        </View>
      </View>

      {/* Botones de acción */}
      <View className="flex flex-row space-x-3 mt-6">
        <TouchableOpacity className="bg-blue-500 px-4 py-2 rounded-lg">
          <Text className="text-white">Generar Reporte PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity className="bg-green-500 px-4 py-2 rounded-lg">
          <Text className="text-white">Exportar a Excel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}