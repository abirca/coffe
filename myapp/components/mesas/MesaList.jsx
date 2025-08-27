import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import api from '../../lib/api';
import MesaForm from './MesaForm';

export default function MesaList() {
  const [mesas, setMesas] = useState([]);
  const [editingMesa, setEditingMesa] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showModalDisponible, setShowModalDisponible] = useState(false);
  const [mesaCambiarEstado, setMesaCambiarEstado] = useState(null);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [mesaCambiarDisponible, setMesaCambiarDisponible] = useState(null);

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchMesas();
  }, []);

  const fetchMesas = async () => {
    try {
      const res = await api.get('mesas/');
      setMesas(res.data);
    } catch {
      mostrarToast('error', 'Error cargando mesas');
    }
  };

  const confirmarCambioEstado = (mesa, estado) => {
    setMesaCambiarEstado(mesa);
    setNuevoEstado(estado);
    setShowModal(true);
  };

  const cambiarEstadoMesa = async () => {
    if (!mesaCambiarEstado) return;
    
    try {
      await api.patch(`mesas/${mesaCambiarEstado.id}/`, { estado: nuevoEstado });
      setShowModal(false);
      setMesaCambiarEstado(null);
      mostrarToast('success', `Estado de mesa cambiado a ${nuevoEstado}`);
      fetchMesas();
    } catch (error) {
      console.error('Error cambiando estado de mesa:', error);
      mostrarToast('error', 'Error cambiando estado de mesa');
    }
  };

  const confirmarCambioDisponible = (mesa) => {
    setMesaCambiarDisponible(mesa);
    setShowModalDisponible(true);
  };

  const cambiarDisponibleMesa = async () => {
    if (!mesaCambiarDisponible) return;
    
    try {
      const nuevoDisponible = !mesaCambiarDisponible.disponible;
      await api.patch(`mesas/${mesaCambiarDisponible.id}/`, { disponible: nuevoDisponible });
      setShowModalDisponible(false);
      setMesaCambiarDisponible(null);
      mostrarToast('success', `Mesa ${nuevoDisponible ? 'activada' : 'desactivada'} correctamente`);
      fetchMesas();
    } catch (error) {
      console.error('Error cambiando disponibilidad de mesa:', error);
      mostrarToast('error', 'Error cambiando disponibilidad de mesa');
    }
  };

  const onEdit = (mesa) => {
    setEditingMesa(mesa);
    setShowForm(true);
  };

  const onNuevo = () => {
    setEditingMesa(null);
    setShowForm(true);
  };

  const onFormClose = (refrescar = false) => {
    setShowForm(false);
    if (refrescar) {
      fetchMesas();
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'libre': return 'bg-green-100 text-green-800';
      case 'ocupada': return 'bg-red-100 text-red-800';
      case 'reservada': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEstadoActions = (mesa) => {
    if (!mesa.disponible) return null;
    
    switch (mesa.estado) {
      case 'libre':
        return (
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={() => confirmarCambioEstado(mesa, 'ocupada')}
              className="bg-red-500 px-3 py-1 rounded-lg"
            >
              <Text className="text-white text-xs">Ocupar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => confirmarCambioEstado(mesa, 'reservada')}
              className="bg-yellow-500 px-3 py-1 rounded-lg"
            >
              <Text className="text-white text-xs">Reservar</Text>
            </TouchableOpacity>
          </View>
        );
      case 'ocupada':
        return (
          <TouchableOpacity
            onPress={() => confirmarCambioEstado(mesa, 'libre')}
            className="bg-green-500 px-3 py-1 rounded-lg"
          >
            <Text className="text-white text-xs">Liberar</Text>
          </TouchableOpacity>
        );
      case 'reservada':
        return (
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={() => confirmarCambioEstado(mesa, 'libre')}
              className="bg-green-500 px-3 py-1 rounded-lg"
            >
              <Text className="text-white text-xs">Liberar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => confirmarCambioEstado(mesa, 'ocupada')}
              className="bg-red-500 px-3 py-1 rounded-lg"
            >
              <Text className="text-white text-xs">Ocupar</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View className="p-4 bg-gray-50 flex-1">
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-gray-800">Mesas</Text>
        <TouchableOpacity
          onPress={onNuevo}
          className="bg-yellow-400 px-4 py-2 rounded-lg"
        >
          <Text className="text-black font-semibold">Nueva Mesa</Text>
        </TouchableOpacity>
      </View>

      {/* Formulario */}
      {showForm && (

            <MesaForm mesa={editingMesa} onClose={onFormClose} />

      )}

      {/* Lista de mesas */}
      <ScrollView className="max-h-96">
        {mesas.length === 0 ? (
          <View className="py-8 items-center">
            <Text className="text-gray-500">No hay mesas activas</Text>
          </View>
        ) : (
          <View className="divide-y divide-gray-200">
            {mesas.map((item) => (
              <View
                key={item.id}
                className="flex flex-row justify-between items-center py-4 px-2"
              >
                <View className="flex-1">
                  <View className="flex flex-row flex-wrap gap-2 mt-1">
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">
                      Mesa: {item.numero}
                    </Text>
                    <Text className={`${getEstadoColor(item.estado)} px-2 py-1 rounded-full text-xs`}>
                      Estado: {item.estado}
                    </Text>                      
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">
                      Capacidad: {item.capacidad}
                    </Text>
                    <View className={`px-2 py-1 rounded-full ${
                      item.disponible ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <Text className={`text-xs ${
                        item.disponible ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {item.disponible ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
                <View className="flex flex-row gap-2">
                  {getEstadoActions(item)}
                  <TouchableOpacity
                    onPress={() => onEdit(item)}
                    className="bg-blue-500 px-3 py-2 rounded-lg"
                  >
                    <Text className="text-white text-xs">Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => confirmarCambioDisponible(item)}
                    className={`px-3 py-2 rounded-lg ${
                      item.disponible ? 'bg-red-500' : 'bg-green-500'
                    }`}
                  >
                    <Text className="text-white text-xs">
                      {item.disponible ? 'Desactivar' : 'Activar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal de confirmación para cambiar estado */}
      {showModal && (
        <View className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
          <View className="bg-white rounded-xl p-6 w-5/6 max-w-md">
            <Text className="text-lg font-semibold text-gray-800 mb-4">
              Cambiar Estado de Mesa
            </Text>
            <Text className="text-gray-600 mb-6">
              ¿Seguro que quieres cambiar el estado de la Mesa {mesaCambiarEstado?.numero} de{' '}
              <Text className="font-semibold capitalize">{mesaCambiarEstado?.estado}</Text> a{' '}
              <Text className="font-semibold capitalize">{nuevoEstado}</Text>?
            </Text>
            <View className="flex flex-row justify-end gap-3">
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
              >
                <Text className="text-gray-700">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={cambiarEstadoMesa}
                className="px-4 py-2 rounded-lg bg-yellow-500"
              >
                <Text className="text-white font-semibold">Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Modal de confirmación para cambiar disponibilidad */}
      {showModalDisponible && (
        <View className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
          <View className="bg-white rounded-xl p-6 w-5/6 max-w-md">
            <Text className="text-lg font-semibold text-gray-800 mb-4">
              {mesaCambiarDisponible?.disponible ? 'Desactivar Mesa' : 'Activar Mesa'}
            </Text>
            <Text className="text-gray-600 mb-6">
              ¿Seguro que quieres {mesaCambiarDisponible?.disponible ? 'desactivar' : 'activar'} la Mesa{' '}
              <Text className="font-semibold">{mesaCambiarDisponible?.numero}</Text>?
            </Text>
            <View className="flex flex-row justify-end gap-3">
              <TouchableOpacity
                onPress={() => setShowModalDisponible(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
              >
                <Text className="text-gray-700">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={cambiarDisponibleMesa}
                className={`px-4 py-2 rounded-lg ${
                  mesaCambiarDisponible?.disponible ? 'bg-red-500' : 'bg-green-500'
                }`}
              >
                <Text className="text-white font-semibold">
                  {mesaCambiarDisponible?.disponible ? 'Desactivar' : 'Activar'}
                </Text>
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