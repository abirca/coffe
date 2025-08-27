import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import ProductosList from "../components/productos/ProductosList";
import ProductosInactivosList from "../components/productos/ProductosInactivosList";
import Usuarios from "../components/usuarios/UsuariosList";
import Mesas from "../components/mesas/MesaList";
import Pedidos from "../components/pedidos/PedidosList";
import Proveedores from "../components/compras/ProveedoresList";
import Compras from "../components/compras/ComprasList";
import Reportes from "../components/reportes/ReportesList";
import Inventario from "../components/inventario/InventarioList";

export default function Admin() {
  const [tab, setTab] = useState("productos");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "productos", label: "Productos Activos", icon: "🍽️" },
    { id: "productosInactivos", label: "Productos Inactivos", icon: "📦" },
    { id: "usuarios", label: "Usuarios", icon: "👥" },
    { id: "mesas", label: "Mesas", icon: "🪑" },
    { id: "pedidos", label: "Pedidos", icon: "📋" },
    { id: "proveedores", label: "Proveedores", icon: "🏢" },
    { id: "compras", label: "Compras", icon: "🛒" },
    { id: "inventario", label: "Inventario", icon: "📦" },
    { id: "reportes", label: "Reportes", icon: "📈" }
  ];

  const getTitle = () => {
    const currentTab = tabs.find(t => t.id === tab);
    return currentTab ? currentTab.label : "Panel de Administración";
  };

  const renderContent = () => {
    switch (tab) {
      case "productos":
        return <ProductosList />;
      case "productosInactivos":
        return <ProductosInactivosList />;
      case "usuarios":
        return <Usuarios />;
      case "mesas":
          return <Mesas />;
      case "pedidos":
        return <Pedidos />;
      case "proveedores":
        return <Proveedores />;
      case "compras":
        return <Compras />;
      case "inventario":
        return <Inventario />;
      case "reportes":
        return <Reportes />;
      case "dashboard":
      default:
        return <Dashboard />;
    }
  };

  const Dashboard = () => (
    <View className="p-4">
      <Text className="text-xl font-bold mb-4">Resumen General</Text>
      <View className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Total Productos</Text>
          <Text className="text-2xl font-bold">42</Text>
        </View>
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Usuarios Activos</Text>
          <Text className="text-2xl font-bold">8</Text>
        </View>
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Pedidos Hoy</Text>
          <Text className="text-2xl font-bold">24</Text>
        </View>
        <View className="bg-white p-4 rounded-lg shadow">
          <Text className="text-gray-500 text-sm">Ventas Hoy</Text>
          <Text className="text-2xl font-bold">$1,250</Text>
        </View>
      </View>
      
      <Text className="text-lg font-bold mb-4">Acciones Rápidas</Text>
      <View className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TouchableOpacity 
          className="bg-blue-500 p-4 rounded-lg"
          onPress={() => setTab("productos")}
        >
          <Text className="text-white text-center">Gestionar Productos</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className="bg-green-500 p-4 rounded-lg"
          onPress={() => setTab("compras")}
        >
          <Text className="text-white text-center">Registrar Compra</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-100 flex-row">
      {/* Botón Hamburguesa para móviles */}
      <TouchableOpacity
        onPress={() => setSidebarOpen(!sidebarOpen)}
        className="absolute top-4 left-4 z-50 p-2 bg-gray-900 rounded-md md:hidden"
      >
        <Text className="text-white text-xl">☰</Text>
      </TouchableOpacity>

      {/* Overlay para móviles */}
      {sidebarOpen && (
        <TouchableOpacity
          className="absolute inset-0 bg-black/40 z-30 md:hidden"
          onPress={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <View
        className={`
          absolute md:relative z-40 h-full
          w-64 bg-gray-900 flex flex-col
          transform transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-64 md:translate-x-0"}
        `}
      >
        <View className="p-6 border-b border-gray-700">
          <Text className="text-2xl font-bold text-white">
            ☕ Coffee Admin
          </Text>
          <Text className="text-gray-400 text-sm mt-1">
            Panel de Administración
          </Text>
        </View>
        
        <ScrollView className="flex-1 p-4">
          <View className="space-y-2">
            {tabs.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full px-4 py-3 rounded-lg flex flex-row items-center ${
                  tab === item.id 
                    ? "bg-yellow-400" 
                    : "bg-gray-800 hover:bg-gray-700"
                }`}
              >
                <Text className="text-lg mr-3">{item.icon}</Text>
                <Text
                  className={`text-base font-medium ${
                    tab === item.id ? "text-black" : "text-white"
                  }`}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Footer del sidebar */}
        <View className="p-4 border-t border-gray-700">
          <Text className="text-gray-400 text-xs">
            Sistema de Gestión v1.0
          </Text>
        </View>
      </View>

      {/* Contenido Principal */}
      <View className="flex-1 p-6">
        {/* Header del contenido */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-800">
            {getTitle()}
          </Text>
          <Text className="text-gray-600 mt-1">
            Administra todos los aspectos del restaurante
          </Text>
        </View>

        {/* Contenido */}
        <View className="bg-white shadow-lg rounded-xl p-6 flex-1">
          <ScrollView className="flex-1">
            {renderContent()}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}