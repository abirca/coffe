import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, FlatList, Switch } from 'react-native';
import api from '../../lib/api';

export default function MesaForm({ mesa, onClose }) {
  const [numero, setNumero] = useState('');
  const [capacidad, setCapacidad] = useState('');
  const [estado, setEstado] = useState('libre');
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const estados = ['libre', 'ocupada', 'reservada'];

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (mesa) {
      setNumero(mesa.numero?.toString() || '');
      setCapacidad(mesa.capacidad?.toString() || '');
      setEstado(mesa.estado || 'libre');
    }
  }, [mesa]);

  const validarFormulario = () => {
    const nuevosErrores = {};
    
    if (!numero.trim()) nuevosErrores.numero = 'El número de mesa es obligatorio';
    if (numero && isNaN(numero)) nuevosErrores.numero = 'El número debe ser numérico';
    if (!capacidad.trim()) nuevosErrores.capacidad = 'La capacidad es obligatoria';
    if (capacidad && (isNaN(capacidad) || parseInt(capacidad) <= 0)) nuevosErrores.capacidad = 'Capacidad inválida';
    if (!estado.trim()) nuevosErrores.estado = 'El estado es obligatorio';
    
    setErrors(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async () => {
    if (!validarFormulario()) return;
    
    setLoading(true);
    
    try {
      const data = { 
        numero: parseInt(numero),
        capacidad: parseInt(capacidad),
        estado
      };
      
      if (mesa) {
        // Actualizar mesa existente
        await api.patch(`mesas/${mesa.id}/`, data);
        mostrarToast('success', 'Mesa actualizada correctamente');
      } else {
        // Crear nueva mesa
        await api.post('mesas/', data);
        mostrarToast('success', 'Mesa creada correctamente');
      }
      
      onClose(true);
    } catch (error) {
      console.error('Error guardando mesa:', error);
      mostrarToast('error', 'Error guardando mesa');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-white border border-gray-200 rounded-xl p-6 mb-4 shadow-sm">
      <Text className="text-xl font-semibold text-gray-800 mb-4">
        {mesa ? 'Editar Mesa' : 'Nueva Mesa'}
      </Text>

      <ScrollView className="max-h-96">
        <View className="space-y-4">
          {/* Número de mesa */}
          <View>
            <TextInput
              keyboardType="numeric"
              className={`w-full border ${errors.numero ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="Número de mesa *"
              value={numero}
              onChangeText={setNumero}
            />
            {errors.numero && <Text className="text-red-500 text-xs mt-1">{errors.numero}</Text>}
          </View>
          
          {/* Capacidad */}
          <View>
            <TextInput
              keyboardType="numeric"
              className={`w-full border ${errors.capacidad ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="Capacidad *"
              value={capacidad}
              onChangeText={setCapacidad}
            />
            {errors.capacidad && <Text className="text-red-500 text-xs mt-1">{errors.capacidad}</Text>}
          </View>
          
          {/* Estado */}
          <View>
            <TouchableOpacity 
              className={`border ${errors.estado ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 flex-row justify-between items-center`}
              onPress={() => setShowEstadoModal(true)}
            >
              <Text className={estado ? "text-black" : "text-gray-400"}>
                {estado || "Seleccione un estado *"}
              </Text>
              <Text className="text-gray-400">▼</Text>
            </TouchableOpacity>
            {errors.estado && <Text className="text-red-500 text-xs mt-1">{errors.estado}</Text>}
          </View>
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

      {/* Modal de Estados */}
      <Modal
        visible={showEstadoModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEstadoModal(false)}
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
                    setShowEstadoModal(false);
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
              onPress={() => setShowEstadoModal(false)}
              className="mt-6 p-3 bg-gray-100 rounded-lg"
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