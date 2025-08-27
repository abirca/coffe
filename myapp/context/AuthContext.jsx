// src/context/AuthContext.jsx
import { createContext, useState, useEffect } from 'react';
import api from '../lib/api';
import storage from '../lib/storage';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carga inicial
  useEffect(() => {
    (async () => {
      try {
        const raw = await storage.getItem('user');
        console.log("Usuario cargado de storage:", raw); // 👀 DEBUG
        if (raw) setUser(JSON.parse(raw));
      } catch (err) {
        console.log('Error cargando user:', err);
      } finally {
        console.log('setLoading: False');
        setLoading(false);
      }
    })();
  }, []);

  // Login
  const login = async (tokens) => {
    await storage.setItem('accessToken', tokens.access);
    await storage.setItem('refreshToken', tokens.refresh);

    try {
      const res = await api.get('usuarios/perfil/');
      const userObj = { username: res.data.username, rol: res.data.rol };
      await storage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
    } catch (err) {
      await storage.removeItem('accessToken');
      await storage.removeItem('refreshToken');
      setUser(null);
      throw err;
    }
  };

  // Logout
  const logout = async () => {
    await storage.removeItem('accessToken');
    await storage.removeItem('refreshToken');
    await storage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
