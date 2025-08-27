// src/api.js
import axios from 'axios';
import storage from './storage'; // Importa el objeto storage

const api = axios.create({
  baseURL: 'http://localhost:8000/api/',
});

// 1. Interceptor para AÑADIR el token a las peticiones
api.interceptors.request.use(async config => {
  // Ahora usamos await con storage.getItem
  const token = await storage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// 2. Interceptor para MANEJAR los errores de token expirado
api.interceptors.response.use(
  // Si la respuesta es exitosa, no hagas nada, solo devuélvela
  response => response,
  
  // Si hay un error en la respuesta
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 y no es una petición de reintento
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Marca la petición para evitar bucles infinitos

      try {
        // Ahora usamos await con storage.getItem
        const refreshToken = await storage.getItem('refreshToken');
        
        // Pide un nuevo token de acceso usando el de refresco
        const response = await axios.post('http://localhost:8000/api/token/refresh/', {
          refresh: refreshToken
        });
        
        const newAccessToken = response.data.access;
        
        // Ahora usamos await con storage.setItem
        await storage.setItem('accessToken', newAccessToken);
        
        // Actualiza el header de la petición original
        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        
        // Reintenta la petición original con el nuevo token
        return api(originalRequest);

      } catch (refreshError) {
        // Si el token de refresco también falla (expiró o es inválido)
        console.error("Error al refrescar el token:", refreshError);
        // Ahora usamos await con storage.removeItem
        await storage.removeItem('accessToken');
        await storage.removeItem('refreshToken');
        window.location.href = '/login'; // O la ruta de tu login
        
        return Promise.reject(refreshError);
      }
    }

    // Para otros errores, simplemente rechaza la promesa
    return Promise.reject(error);
  }
);

export default api;