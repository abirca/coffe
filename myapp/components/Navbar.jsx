import React, { useContext } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const router = useRouter();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.replace('/Login');
  };

  return (
    <View style={styles.nav}>
      <View style={styles.left}>
        <Link href="/" asChild>
          <Pressable><Text style={styles.link}>Coffe</Text></Pressable>
        </Link>
        {user.rol === 'Mesero' || user.rol === 'Administrador' && (
          <Link href="/Mesas" asChild>
            <Pressable><Text style={styles.link}>Mesas</Text></Pressable>
          </Link>
        )}
        {user.rol === 'Cajero' || user.rol === 'Administrador' && (
          <Link href="/Cajero" asChild>
            <Pressable><Text style={styles.link}>Cajero</Text></Pressable>
          </Link>
        )}
        {user.rol === 'Mesero' || user.rol === 'Administrador' && (
          <Link href="/Pedidos" asChild>
            <Pressable><Text style={styles.link}>Pedidos</Text></Pressable>
          </Link>
        )}
        {user.rol === 'Administrador' && (
          <Link href="/Admin" asChild>
            <Pressable><Text style={styles.link}>Admin</Text></Pressable>
          </Link>
          
        )}
      </View>
      <View style={styles.right}>
        <Text style={styles.userText}>
          Hola{Platform.OS === 'web' ? ',' : ''} {user.username}
        </Text>
        <Pressable onPress={handleLogout} style={styles.button}>
          <Text style={styles.buttonText}>Salir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1f2937',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: Platform.OS === 'web' ? 0 : StyleSheet.hairlineWidth,
    borderBottomColor: '#111827',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  link: {
    color: 'white',
    fontSize: 16,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  userText: {
    color: 'white',
    marginRight: 8,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#374151',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
});