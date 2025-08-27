import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Switch, Modal, FlatList, Keyboard } from 'react-native';
import api from '../../lib/api';

// Simulación de una API
const mockApi = {
  getCategorias: () => Promise.resolve([
    { id: 1, nombre: 'Cafés y Espressos' },
    { id: 2, nombre: 'Bebidas Frías' },
    { id: 3, nombre: 'Tés y Infusiones' },
    { id: 4, nombre: 'Postres y Dulces' },
    { id: 5, nombre: 'Opciones Saladas' },
    { id: 6, nombre: 'Bebidas de Especialidad' },
    { id: 7, nombre: 'Comida' }
  ]),
  createCategoria: (nombre) => Promise.resolve({ id: Date.now(), nombre }),
};

export default function ProductoForm({ producto, onClose }) {
  const [nombre, setNombre] = useState('');
  const [precio_venta, setPrecioVenta] = useState('');
  const [precio_compra, setPrecioCompra] = useState('');
  const [stock, setStock] = useState('');
  const [codigo, setCodigo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('');
  const [activo, setActivo] = useState(true);
  const [categorias, setCategorias] = useState([]);
  const [showCategoriasModal, setShowCategoriasModal] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Cargar datos iniciales
  useEffect(() => {
    cargarCategorias();
    
    if (producto) {
      setNombre(producto.nombre || '');
      setPrecioVenta(formatearPrecioParaInput(producto.precio_venta || ''));
      setPrecioCompra(formatearPrecioParaInput(producto.precio_compra || ''));
      setStock(producto.stock?.toString() || '');
      setCodigo(producto.codigo?.toString() || '');
      setDescripcion(producto.descripcion || '');
      setCategoria(producto.categoria || '');
      setActivo(producto.activo !== false);
    }
  }, [producto]);

  // Cargar categorías desde la API
  const cargarCategorias = async () => {
    try {
      const data = await mockApi.getCategorias();
      setCategorias(data);
    } catch (error) {
      mostrarToast('error', 'creando categoría');
      console.error('Error cargando categorías:', error);
    }
  };

  // Formatear precio para mostrar en el input con separadores de miles
  const formatearPrecioParaInput = (valor) => {
    if (!valor && valor !== 0) return '';
    const numero = parseFloat(valor);
    if (isNaN(numero)) return '';
    
    // Formatear con separadores de miles sin decimales
    return numero.toLocaleString('es-CO', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    });
  };

   // Convertir el precio formateado a número para guardar
   const parsePrecioFormateado = (valor) => {
     // Si el valor es nulo o vacío, devuelve 0.
     if (!valor) return 0;
     
     // Elimina todos los caracteres que no sean dígitos.
     const cleaned = valor.replace(/\D/g, '');
     
     // Convierte la cadena limpia a un número entero.
     // Si el resultado no es un número (NaN), devuelve 0.
     return parseInt(cleaned, 10) || 0;
    };

  // Manejar cambio en precios (validar y formatear)
  const handlePrecioChange = (text, setter) => {
   // Paso 1: Limpiar el texto de cualquier caracter que no sea un dígito
   // Esto es crucial para poder convertirlo a un número.
   const cleanedText = text.replace(/\D/g, '');
  
   // Si el texto está vacío, el input debe estar vacío también.
   if (cleanedText === '') {
     setter('');
    return;
   }
  
   // Paso 2: Convertir el texto limpio a un número entero
   const number = parseInt(cleanedText, 10);
  
   // Si el resultado no es un número válido, no hagas nada.
   if (isNaN(number)) {
     return;
   }
  
   // Paso 3: Formatear el número con separadores de miles (puntos).
   // Usamos 'es-CO' para garantizar que el separador sea un punto.
   const formattedNumber = number.toLocaleString('es-CO');
  
   // Paso 4: Actualizar el estado con el número ya formateado.
   setter(formattedNumber);
  };

  // Validar que solo se ingresen números en código y stock
  const handleNumericChange = (text, setter, field) => {
    // Permitir solo números
    const numericText = text.replace(/[^0-9]/g, '');
    setter(numericText);
    
    // Limpiar error si existe
    if (errors[field]) {
      setErrors({...errors, [field]: ''});
    }
  };

  // Validar formulario
  const validarFormulario = () => {
    const nuevosErrores = {};
    
    if (!nombre.trim()) nuevosErrores.nombre = 'El nombre es obligatorio';
    if (!precio_venta.trim()) nuevosErrores.precio_venta = 'El precio de venta es obligatorio';
    if (precio_venta && parsePrecioFormateado(precio_venta) <= 0) nuevosErrores.precio_venta = 'El precio debe ser mayor a 0';
    if (precio_compra && parsePrecioFormateado(precio_compra) < 0) nuevosErrores.precio_compra = 'El precio no puede ser negativo';
    if (!codigo.trim()) nuevosErrores.codigo = 'El código es obligatorio';
    if (codigo && isNaN(codigo)) nuevosErrores.codigo = 'El código debe ser numérico';
    if (!stock.trim()) nuevosErrores.stock = 'El stock es obligatorio';
    if (stock && (isNaN(stock) || parseInt(stock) < 0)) nuevosErrores.stock = 'Stock inválido';
    if (!categoria.trim()) nuevosErrores.categoria = 'La categoría es obligatoria';
    
    setErrors(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  // Guardar nueva categoría
  const guardarNuevaCategoria = async () => {
    if (!nuevaCategoria.trim()) {
      mostrarToast('error', 'Por favor ingrese un nombre para la categoría');
      return;
    }
    
    try {
      const categoriaCreada = await mockApi.createCategoria(nuevaCategoria);
      setCategorias([...categorias, categoriaCreada]);
      setCategoria(categoriaCreada.nombre);
      setNuevaCategoria('');
      setShowCategoriasModal(false);
    } catch (error) {
      console.error('Error creando categoría:', error);
      mostrarToast('error', 'creando categoría');
    }
  };

  // Enviar formulario
  const handleSubmit = async () => {
    if (!validarFormulario()) return;
    
    setLoading(true);
    
    try {
      const productData = {
        nombre: nombre.trim(),
        precio_venta: parsePrecioFormateado(precio_venta) || 0,
        precio_compra: parsePrecioFormateado(precio_compra) || 0,
        stock: parseInt(stock) || 0,
        codigo: parseInt(stock) || 0,
        descripcion: descripcion.trim(),
        categoria: categoria.trim(),
        activo: activo
      };
      
      if (producto) {
        // Actualizar producto existente
        await api.patch(`productos/${producto.id}/`, productData);
      } else {
        // Crear nuevo producto
        await api.post('productos/', productData);
      }
      
      onClose(true);
    } catch (error) {
      console.error('Error guardando producto:', error);
      Alert.alert('Error', 'Error guardando producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-white border border-gray-200 rounded-xl p-6 mb-4 shadow-sm">
      <Text className="text-xl font-semibold text-gray-800 mb-4">
        {producto ? 'Editar Producto' : 'Nuevo Producto'}
      </Text>

      <ScrollView className="max-h-96">
        <View className="space-y-4">
          {/* Nombre */}
          <View>
            <TextInput
              className={`w-full border ${errors.nombre ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="Nombre del producto *"
              value={nombre}
              onChangeText={setNombre}
            />
            {errors.nombre && <Text className="text-red-500 text-xs mt-1">{errors.nombre}</Text>}
          </View>
          
          {/* Código */}
          <View>
            <TextInput
              keyboardType="numeric"
              className={`w-full border ${errors.codigo ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="Código *"
              value={codigo}
              onChangeText={(text) => handleNumericChange(text, setCodigo, 'codigo')}
            />
            {errors.codigo && <Text className="text-red-500 text-xs mt-1">{errors.codigo}</Text>}
          </View>
          
          {/* Categoría */}
          <View>
            <TouchableOpacity 
              className={`border ${errors.categoria ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 flex-row justify-between items-center`}
              onPress={() => setShowCategoriasModal(true)}
            >
              <Text className={categoria ? "text-black" : "text-gray-400"}>
                {categoria || "Seleccione una categoría *"}
              </Text>
              <Text className="text-gray-400">▼</Text>
            </TouchableOpacity>
            {errors.categoria && <Text className="text-red-500 text-xs mt-1">{errors.categoria}</Text>}
          </View>
          
          {/* Precios */}
          <View className="flex flex-row gap-3">
            <View className="flex-1">
              <Text className="text-gray-700 text-sm mb-1">Precio de compra</Text>
              <View className="flex-row items-center border border-gray-300 rounded-lg overflow-hidden">
                <Text className="bg-gray-100 px-3 py-3">$</Text>
                <TextInput
                  keyboardType="numeric"
                  className="flex-1 p-3"
                  placeholder="0 *"
                  value={precio_compra}
                  onChangeText={(text) => handlePrecioChange(text, setPrecioCompra)}
                />
              </View>
              {errors.precio_compra && <Text className="text-red-500 text-xs mt-1">{errors.precio_compra}</Text>}
            </View>
            
            <View className="flex-1">
              <Text className="text-gray-700 text-sm mb-1">Precio de venta *</Text>
              <View className="flex-row items-center border border-gray-300 rounded-lg overflow-hidden">
                <Text className="bg-gray-100 px-3 py-3">$</Text>
                <TextInput
                  keyboardType="numeric"
                  className="flex-1 p-3"
                  placeholder="0 *"
                  value={precio_venta}
                  onChangeText={(text) => handlePrecioChange(text, setPrecioVenta)}
                />
              </View>
              {errors.precio_venta && <Text className="text-red-500 text-xs mt-1">{errors.precio_venta}</Text>}
            </View>
          </View>
          
          {/* Stock */}
          <View>
            <Text className="text-gray-700 text-sm mb-1">Stock inicial *</Text>
            <TextInput
              keyboardType="numeric"
              className={`w-full border ${errors.stock ? 'border-red-500' : 'border-gray-300'} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400`}
              placeholder="0 *"
              value={stock}
              onChangeText={(text) => handleNumericChange(text, setStock, 'stock')}
            />
            {errors.stock && <Text className="text-red-500 text-xs mt-1">{errors.stock}</Text>}
          </View>
          
          {/* Descripción */}
          <View>
            <Text className="text-gray-700 text-sm mb-1">Descripción</Text>
            <TextInput
              multiline
              numberOfLines={3}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Descripción del producto"
              value={descripcion}
              onChangeText={setDescripcion}
            />
          </View>
          
          {/* Activo */}
          {producto && (
            <View className="flex flex-row items-center justify-between">
              <Text className="text-gray-700">Producto activo</Text>
              <Switch
                value={activo}
                onValueChange={setActivo}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={activo ? '#f5dd4b' : '#f4f3f4'}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Botones */}
      <View className="flex flex-row justify-end gap-2 mt-6">
        <TouchableOpacity
          onPress={() => onClose(false)}
          disabled={loading}
          className="px-4 py-2 rounded-lg border border-gray-300 bg-white"
        >
          <Text className="text-gray-700 font-medium">Cancelar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={loading}
          className={`px-4 py-2 rounded-lg bg-yellow-400 ${loading ? 'opacity-50' : ''}`}
        >
          <Text className="text-black font-semibold">
            {loading ? 'Guardando...' : 'Guardar'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modal de Categorías */}
      <Modal
        visible={showCategoriasModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoriasModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/70 p-4">
          <View className="bg-white w-full max-w-md rounded-xl p-6">
            <Text className="text-xl font-semibold text-gray-800 mb-4">Seleccionar Categoría</Text>
            
            {/* Lista de Categorías */}
            <FlatList
              data={categorias}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setCategoria(item.nombre);
                    setShowCategoriasModal(false);
                  }}
                  className="p-3 border-b border-gray-200"
                >
                  <Text className="text-gray-800">{item.nombre}</Text>
                </TouchableOpacity>
              )}
              className="max-h-48 mb-4"
            />
            
            {/* Crear Nueva Categoría */}
            <View className="border-t border-gray-200 pt-4">
              <Text className="font-medium text-gray-700 mb-2">Crear nueva categoría</Text>
              <View className="flex-row">
                <TextInput
                  className="flex-1 border border-gray-300 rounded-l-lg p-3"
                  placeholder="Nombre de la categoría"
                  value={nuevaCategoria}
                  onChangeText={setNuevaCategoria}
                />
                <TouchableOpacity
                  onPress={guardarNuevaCategoria}
                  className="bg-yellow-400 px-4 justify-center rounded-r-lg"
                >
                  <Text className="font-semibold">Agregar</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Botón Cerrar */}
            <TouchableOpacity
              onPress={() => setShowCategoriasModal(false)}
              className="mt-6 p-3 bg-gray-100 rounded-lg"
            >
              <Text className="text-center text-gray-700 font-medium">Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}