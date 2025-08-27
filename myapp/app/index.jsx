import React, { useContext, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from '../context/AuthContext';
import api from '../lib/api';
import "../global.css";

export default function HomePage() {
  const { user, loading } = useContext(AuthContext);
  const router = useRouter();
  const [stats, setStats] = useState({
    mesasOcupadas: 0,
    mesasDisponibles: 0,
    pedidosPendientes: 0,
    pedidosPreparacion: 0,
    pedidosServidos: 0,
    ventasHoy: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Redirigir al login si no hay usuario
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/Login');
    }
  }, [user, loading]);

  // Cargar estadísticas
  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      
      // Obtener estadísticas de mesas
      const mesasRes = await api.get('mesas/');
      const mesasOcupadas = mesasRes.data.filter(m => m.estado === 'ocupada').length;
      const mesasDisponibles = mesasRes.data.filter(m => m.estado === 'libre').length;
      
      // Obtener estadísticas de pedidos
      const pedidosRes = await api.get('pedidos/');
      const pedidosPendientes = pedidosRes.data.filter(p => p.estado === 'pendiente').length;
      const pedidosPreparacion = pedidosRes.data.filter(p => p.estado === 'preparando').length;
      const pedidosServidos = pedidosRes.data.filter(p => p.estado === 'servido').length;
      
      // Calcular ventas de hoy (pedidos cerrados hoy)
      const hoy = new Date().toISOString().split('T')[0];
      const ventasHoy = pedidosRes.data
        .filter(p => p.estado === 'cerrado' && p.creado_en.includes(hoy))
        .reduce((total, p) => total + (parseFloat(p.total) || 0), 0);
      
      setStats({
        mesasOcupadas,
        mesasDisponibles,
        pedidosPendientes,
        pedidosPreparacion,
        pedidosServidos,
        ventasHoy
      });
      setLoadingStats(false);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      setLoadingStats(false);
    }
  };

  if (!user) {
    return null;
  }

  if (loading || loadingStats) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Definir accesos rápidos según el rol
  const quickActions = {
    Administrador: [
      { name: 'Gestión Mesas', path: '/Mesas', icon: '🪑' },
      { name: 'Panel Admin', path: '/Admin', icon: '⚙️' },
      { name: 'Monitor Cocina', path: '/Cocina', icon: '👨‍🍳' },
      { name: 'Caja', path: '/Cajero', icon: '💰' }
    ],
    Mesero: [
      { name: 'Gestión Mesas', path: '/Mesas', icon: '🪑' },
      { name: 'Pedidos', path: '/Pedidos', icon: '📝' },
      { name: 'Monitor Cocina', path: '/Cocina', icon: '👨‍🍳' }
    ],
    Cocina: [
      { name: 'Monitor Cocina', path: '/Cocina', icon: '👨‍🍳' },
      { name: 'Pedidos Pendientes', path: '/Cocina', icon: '⏰' }
    ],
    Cajero: [
      { name: 'Caja', path: '/Cajero', icon: '💰' },
      { name: 'Gestión Mesas', path: '/Mesas', icon: '🪑' }
    ]
  };

  const userActions = quickActions[user.rol] || [];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header de bienvenida */}
        <View style={styles.header}>
          <Text style={styles.welcome}>¡Hola, {user.username}!</Text>
          <Text style={styles.role}>Rol: {user.rol}</Text>
        </View>

        {/* Tarjetas de estadísticas */}
        <Text style={styles.sectionTitle}>Resumen del Día</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.mesasOcupadas}</Text>
            <Text style={styles.statLabel}>Mesas Ocupadas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.mesasDisponibles}</Text>
            <Text style={styles.statLabel}>Mesas Disponibles</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.pedidosPendientes}</Text>
            <Text style={styles.statLabel}>Pedidos Pendientes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.pedidosPreparacion}</Text>
            <Text style={styles.statLabel}>En Preparación</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.pedidosServidos}</Text>
            <Text style={styles.statLabel}>Listos para Servir</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>${stats.ventasHoy.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Ventas Hoy</Text>
          </View>
        </View>

        {/* Accesos rápidos */}
        <Text style={styles.sectionTitle}>Accesos Rápidos</Text>
        <View style={styles.actionsGrid}>
          {userActions.map((action, index) => (
            <Pressable
              key={index}
              style={styles.actionCard}
              onPress={() => router.push(action.path)}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionText}>{action.name}</Text>
            </Pressable>
          ))}
        </View>

        {/* Información adicional según el rol */}
        {user.rol === 'Administrador' && (
          <>
            <Text style={styles.sectionTitle}>Resumen Administrativo</Text>
            <View style={styles.adminInfo}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Total Empleados:</Text>
                <Text style={styles.infoValue}>8</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Productos en Inventario:</Text>
                <Text style={styles.infoValue}>42</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Ventas del Mes:</Text>
                <Text style={styles.infoValue}>$12,458.75</Text>
              </View>
            </View>
          </>
        )}

        {user.rol === 'Mesero' && (
          <>
            <Text style={styles.sectionTitle}>Mis Mesas Asignadas</Text>
            <View style={styles.meseroInfo}>
              <Text style={styles.infoText}>Tienes 4 mesas asignadas actualmente</Text>
              <Text style={styles.infoSubtext}>2 con pedidos activos</Text>
            </View>
          </>
        )}

        {user.rol === 'Cocina' && (
          <>
            <Text style={styles.sectionTitle}>Estado de la Cocina</Text>
            <View style={styles.kitchenInfo}>
              <Text style={styles.infoText}>Tiempo promedio de preparación: 18min</Text>
              <Text style={styles.infoSubtext}>5 pedidos en proceso</Text>
            </View>
          </>
        )}

        {user.rol === 'Cajero' && (
          <>
            <Text style={styles.sectionTitle}>Estado de Caja</Text>
            <View style={styles.cashierInfo}>
              <Text style={styles.infoText}>Total por cobrar: ${stats.pedidosServidos * 25}</Text>
              <Text style={styles.infoSubtext}>3 facturas pendientes de impresión</Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    padding: 16,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  welcome: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  role: {
    fontSize: 16,
    color: '#6b7280',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
    marginTop: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    textAlign: 'center',
  },
  adminInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  meseroInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  kitchenInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cashierInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  infoText: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 4,
  },
  infoSubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
});