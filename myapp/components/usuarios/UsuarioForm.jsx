import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, FlatList, Switch } from 'react-native';
import api from '../../lib/api';

export default function UsuarioForm({ usuario, onClose }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('Mesero');
  const [isActive, setIsActive] = useState(true);
  const [showRolModal, setShowRolModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const roles = ['Administrador', 'Mesero', 'Cocina', 'Cajero'];

  const mostrarToast = (tipo, mensaje) => {
    setToast({ tipo, mensaje });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (usuario) {
      setUsername(usuario.username || '');
      setEmail(usuario.email || '');
      setRol(usuario.rol || 'Mesero');
      setIsActive(usuario.is_active !== false);
    } else {
      // Para nuevos usuarios, establecer isActive como true por defecto
      setIsActive(true);
    }
  }, [usuario]);

  const validarFormulario = () => {
    const nuevosErrores = {};
    
    if (!username.trim()) nuevosErrores.username = 'El nombre de usuario es obligatorio';
    if (!email.trim()) nuevosErrores.email = 'El correo electrónico es obligatorio';
    if (!usuario && !password.trim()) nuevosErrores.password = 'La contraseña es obligatoria para nuevos usuarios';
    if (!rol.trim()) nuevosErrores.rol = 'El rol es obligatorio';
    
    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) nuevosErrores.email = 'Formato de correo electrónico inválido';
    
    setErrors(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async () => {
    if (!validarFormulario()) return;
    
    setLoading(true);
    
    try {
      const data = { 
        username, 
        email, 
        rol, 
        is_active: isActive 
      };
      
      if (password) data.password = password;
      
      if (usuario) {
        // Actualizar usuario existente
        await api.patch(`usuarios/${usuario.id}/rol/`, data);
        mostrarToast('success', 'Usuario actualizado correctamente');
      } else {
        // Crear nuevo usuario
        await api.post('usuarios/registro/', data);
        mostrarToast('success', 'Usuario creado correctamente');
      }
      
      onClose(true);
    } catch (error) {
      console.error('Error guardando usuario:', error);
      mostrarToast('error', 'Error guardando usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-white border border-gray-200 rounded-xl p-6 mb-4 shadow-sm">
      <Text className="text-xl font-semibold text-gray-800 mb-4">
        {usuario ? 'Editar Usuario' : 'Nuevo Usuario'}
      </Text>

      <ScrollView className="max-h-96">
        <View className="space-y-4">
          {/* Nombre de usuario */}
          <View>
            <TextInput
              className={`w-full border ${errors.username ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="Nombre de usuario *"
              value={username}
              onChangeText={setUsername}
            />
            {errors.username && <Text className="text-red-500 text-xs mt-1">{errors.username}</Text>}
          </View>
          
          {/* Email */}
          <View>
            <TextInput
              keyboardType="email-address"
              autoCapitalize="none"
              className={`w-full border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="Correo electrónico *"
              value={email}
              onChangeText={setEmail}
            />
            {errors.email && <Text className="text-red-500 text-xs mt-1">{errors.email}</Text>}
          </View>
          
          {/* Contraseña */}
          <View>
            <TextInput
              secureTextEntry
              className={`w-full border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder={usuario ? "Nueva contraseña (dejar vacío para no cambiar)" : "Contraseña *"}
              value={password}
              onChangeText={setPassword}
            />
            {errors.password && <Text className="text-red-500 text-xs mt-1">{errors.password}</Text>}
          </View>
          
          {/* Rol */}
          <View>
            <TouchableOpacity 
              className={`border ${errors.rol ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 flex-row justify-between items-center`}
              onPress={() => setShowRolModal(true)}
            >
              <Text className={rol ? "text-black" : "text-gray-400"}>
                {rol || "Seleccione un rol *"}
              </Text>
              <Text className="text-gray-400">▼</Text>
            </TouchableOpacity>
            {errors.rol && <Text className="text-red-500 text-xs mt-1">{errors.rol}</Text>}
          </View>
          
          {/* Activo/Inactivo (solo para edición) */}
          {usuario && (
            <View className="flex flex-row items-center justify-between">
              <Text className="text-gray-700">Usuario activo</Text>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={isActive ? '#f5dd4b' : '#f4f3f4'}
              />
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

      {/* Modal de Roles */}
      <Modal
        visible={showRolModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRolModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/70 p-4">
          <View className="bg-white w-full max-w-md rounded-xl p-6">
            <Text className="text-xl font-semibold text-gray-800 mb-4">Seleccionar Rol</Text>
            
            {/* Lista de Roles */}
            <FlatList
              data={roles}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setRol(item);
                    setShowRolModal(false);
                  }}
                  className="p-3 border-b border-gray-200"
                >
                  <Text className="text-gray-800">{item}</Text>
                </TouchableOpacity>
              )}
              className="max-h-48 mb-4"
            />
            
            {/* Botón Cerrar */}
            <TouchableOpacity
              onPress={() => setShowRolModal(false)}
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