import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView  } from 'react-native';
import api from '../../lib/api';
import UsuarioForm from './UsuarioForm';

export default function UsuariosList() {
  const [usuarios, setUsuarios] = useState([]);
  const [editingUsuario, setEditingUsuario] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [usuarioDesactivar, setUsuarioDesactivar] = useState(null);

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    try {
      const res = await api.get('usuarios/listar/');
      setUsuarios(res.data);
    } catch {
      mostrarToast('error', 'Error cargando usuarios');
    }
  };

  const confirmarDesactivar = (usuario) => {
    setUsuarioDesactivar(usuario);
    setShowModal(true);
  };

  const cambiarEstadoUsuario = async () => {
    if (!usuarioDesactivar) return;
    
    try {
      const nuevoEstado = !usuarioDesactivar.is_active;
      await api.patch(`usuarios/${usuarioDesactivar.id}/rol/`, { is_active: nuevoEstado });
      setShowModal(false);
      setUsuarioDesactivar(null);
      fetchUsuarios(); // Recargar la lista
      mostrarToast('success', `Usuario ${nuevoEstado ? 'activado' : 'desactivado'} correctamente`);
    } catch (error) {
      console.error('Error cambiando estado de usuario:', error);
      mostrarToast('error', 'Error cambiando estado de usuario');
    }
  };

  const onEdit = (usuario) => {
    setEditingUsuario(usuario);
    setShowForm(true);
  };

  const onNuevo = () => {
    setEditingUsuario(null);
    setShowForm(true);
  };

  const onFormClose = (refrescar = false) => {
    setShowForm(false);
    if (refrescar) {
      fetchUsuarios();
      mostrarToast('success', `Usuario ${editingUsuario ? 'actualizado' : 'creado'} con éxito`);
    }
  };


  return (
    <View className="p-4 bg-gray-50 flex-1">
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-gray-800">Usuarios</Text>
        <TouchableOpacity
          onPress={onNuevo}
          className="bg-yellow-400 px-4 py-2 rounded-lg"
        >
          <Text className="text-black font-semibold">Nuevo Usuario</Text>
        </TouchableOpacity>
      </View>

      {/* Formulario */}
      {showForm && (
          <UsuarioForm usuario={editingUsuario} onClose={onFormClose} />
      )}

      
      {/* Lista de productos */}
      <ScrollView className="max-h-96">
        {usuarios.length === 0 ? (
          <View className="py-8 items-center">
            <Text className="text-gray-500">No hay usuarios activos</Text>
          </View>
        ) : (
          <View className="divide-y divide-gray-200">
            {usuarios.map((item) => (
              <View
                key={item.id}
                className="flex flex-row justify-between items-center py-4 px-2"
              >
                <View className="flex-1">
                  <Text className={`font-semibold ${item.is_active ? 'text-gray-800' : 'text-gray-400'} text-base`}>
                  {item.username}
                  </Text>
                  <View className="flex flex-row flex-wrap gap-2 mt-1">
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">Correo: {item.email}</Text>
                    <Text className="text-gray-600 bg-gray-100 px-2 py-1 rounded-full text-xs">Rol: {item.rol}</Text>                      
                    <View className={`px-2 py-1 rounded-full ${
                      item.is_active ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      <Text className={`text-xs ${
                        item.is_active ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {item.is_active ? 'Activo' : 'Inactivo'}
                      </Text>
                    </View>
                  </View>
                </View>
                <View className="flex flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => onEdit(item)}
                    className="bg-blue-500 px-3 py-2 rounded-lg"
                  >
                    <Text className="text-white text-xs">Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => confirmarDesactivar(item)}
                    className={`px-3 py-2 rounded-lg ${
                      item.is_active ? 'bg-red-500' : 'bg-green-500'
                    }`}
                  >
                    <Text className="text-white text-xs">
                      {item.is_active ? 'Desactivar' : 'Activar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      
      {/* Modal de confirmación */}
      {showModal && (
        <View className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
          <View className="bg-white rounded-xl p-6 w-5/6 max-w-md">
            <Text className="text-lg font-semibold text-gray-800 mb-4">
              {usuarioDesactivar?.is_active ? 'Desactivar Usuario' : 'Activar Usuario'}
            </Text>
            <Text className="text-gray-600 mb-6">
              ¿Seguro que quieres {usuarioDesactivar?.is_active ? 'desactivar' : 'activar'} a{' '}
              <Text className="font-semibold">{usuarioDesactivar?.username}</Text>?
            </Text>
            <View className="flex flex-row justify-end gap-3">
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
              >
                <Text className="text-gray-700">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={cambiarEstadoUsuario}
                className={`px-4 py-2 rounded-lg ${usuarioDesactivar?.is_active ? 'bg-red-500' : 'bg-green-500'}`}
              >
                <Text className="text-white font-semibold">
                  {usuarioDesactivar?.is_active ? 'Desactivar' : 'Activar'}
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