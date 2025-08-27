import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import api from '../../lib/api';

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editando, setEditando] = useState(false);
  const [proveedorActual, setProveedorActual] = useState({
    id: null,
    nombre: '',
    telefono: '',
    direccion: ''
  });

  useEffect(() => {
    fetchProveedores();
  }, []);

  const fetchProveedores = async () => {
    try {
      const res = await api.get('proveedores/');
      setProveedores(res.data);
      setLoading(false);
    } catch {
      Alert.alert('Error', 'Error cargando proveedores');
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      if (editando) {
        await api.put(`proveedores/${proveedorActual.id}/`, proveedorActual);
      } else {
        await api.post('proveedores/', proveedorActual);
      }
      setModalVisible(false);
      setProveedorActual({ id: null, nombre: '', telefono: '', direccion: '' });
      setEditando(false);
      fetchProveedores();
    } catch {
      Alert.alert('Error', 'Error guardando proveedor');
    }
  };

  const handleEditar = (proveedor) => {
    setProveedorActual(proveedor);
    setEditando(true);
    setModalVisible(true);
  };

  const handleEliminar = async (id) => {
    try {
      await api.delete(`proveedores/${id}/`);
      fetchProveedores();
    } catch {
      Alert.alert('Error', 'Error eliminando proveedor');
    }
  };

  if (loading) {
    return (
      <View className="flex justify-center items-center h-64">
        <Text>Cargando proveedores...</Text>
      </View>
    );
  }

  return (
    <View>
      <View className="flex flex-row justify-between items-center mb-4">
        <Text className="text-xl font-bold">Lista de Proveedores</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="bg-blue-500 px-4 py-2 rounded-lg"
        >
          <Text className="text-white">Nuevo Proveedor</Text>
        </TouchableOpacity>
      </View>

      {/* Modal para agregar/editar */}
      {modalVisible && (
        <View className="absolute inset-0 bg-black/50 flex justify-center items-center z-10">
          <View className="bg-white p-6 rounded-lg w-11/12 max-w-md">
            <Text className="text-xl font-bold mb-4">
              {editando ? 'Editar Proveedor' : 'Nuevo Proveedor'}
            </Text>
            
            <TextInput
              placeholder="Nombre"
              value={proveedorActual.nombre}
              onChangeText={(text) => setProveedorActual({...proveedorActual, nombre: text})}
              className="border border-gray-300 p-2 rounded-lg mb-3"
            />
            
            <TextInput
              placeholder="Teléfono"
              value={proveedorActual.telefono}
              onChangeText={(text) => setProveedorActual({...proveedorActual, telefono: text})}
              className="border border-gray-300 p-2 rounded-lg mb-3"
            />
            
            <TextInput
              placeholder="Dirección"
              value={proveedorActual.direccion}
              onChangeText={(text) => setProveedorActual({...proveedorActual, direccion: text})}
              multiline
              className="border border-gray-300 p-2 rounded-lg mb-4 h-20"
            />
            
            <View className="flex flex-row justify-end space-x-2">
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="bg-gray-300 px-4 py-2 rounded-lg"
              >
                <Text>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                className="bg-blue-500 px-4 py-2 rounded-lg"
              >
                <Text className="text-white">Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Lista de proveedores */}
      <ScrollView>
        {proveedores.map((proveedor) => (
          <View key={proveedor.id} className="bg-gray-50 p-4 rounded-lg mb-3">
            <View className="flex flex-row justify-between items-start">
              <View className="flex-1">
                <Text className="font-bold text-lg">{proveedor.nombre}</Text>
                <Text className="text-gray-600">{proveedor.telefono}</Text>
                <Text className="text-gray-600 mt-1">{proveedor.direccion}</Text>
              </View>
              
              <View className="flex flex-row space-x-2">
                <TouchableOpacity
                  onPress={() => handleEditar(proveedor)}
                  className="bg-yellow-500 p-2 rounded-lg"
                >
                  <Text className="text-white">Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleEliminar(proveedor.id)}
                  className="bg-red-500 p-2 rounded-lg"
                >
                  <Text className="text-white">Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}