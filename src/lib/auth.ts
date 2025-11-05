/**
 * Sistema de autenticación simple
 * Usa JWT tokens del backend Express
 */

export interface User {
  email: string
  name: string
  role: string
}

const TOKEN_KEY = 'hipoteca_smart_token'
const USER_KEY = 'hipoteca_smart_user'

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  // Usar la misma URL base que apiFetch
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
  const url = `${API_BASE}/auth/login`;
  
  // Log para debugging (solo en desarrollo)
  if (import.meta.env.DEV) {
    console.log('🔐 Intentando login en:', url);
  }
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (import.meta.env.DEV) {
      console.log('📡 Respuesta del servidor:', response.status, response.statusText);
    }

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Error al iniciar sesión';
      
      // Manejar específicamente el error 404
      if (response.status === 404) {
        errorMessage = `Endpoint no encontrado (404). Verifica que el backend esté corriendo en ${API_BASE} y que la ruta /auth/login exista.`;
        if (import.meta.env.DEV) {
          console.error('❌ 404 - Endpoint no encontrado');
          console.error('   URL intentada:', url);
          console.error('   Verifica que el backend esté corriendo en:', API_BASE);
        }
        throw new Error(errorMessage);
      }
      
      try {
        const error = JSON.parse(errorText);
        errorMessage = error.error?.message || error.message || errorMessage;
      } catch {
        errorMessage = errorText || `Error ${response.status}: ${response.statusText}`;
      }
      
      if (import.meta.env.DEV) {
        console.error('❌ Error en login:', errorMessage);
        console.error('   Status:', response.status);
        console.error('   URL:', url);
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    
    if (import.meta.env.DEV) {
      console.log('✅ Login exitoso');
    }
    
    // Guardar token y usuario
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    localStorage.setItem('user', JSON.stringify(data.user)); // Compatibilidad
    
    return data;
  } catch (error: any) {
    if (import.meta.env.DEV) {
      console.error('❌ Error completo en login:', error);
    }
    
    // Si es un error de red, proporcionar un mensaje más claro
    if (error.message?.includes('Failed to fetch') || error.name === 'TypeError') {
      throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:3001');
    }
    
    // Si es un 404, proporcionar un mensaje específico
    if (error.message?.includes('404') || error.message?.includes('Not Found')) {
      throw new Error('El endpoint de autenticación no se encontró. Verifica que el backend esté corriendo y que la URL sea correcta.');
    }
    
    throw error;
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  const userStr = localStorage.getItem(USER_KEY);
  return userStr ? JSON.parse(userStr) : null;
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('user'); // Compatibilidad con código anterior
}

export async function getIdToken(forceRefresh = false): Promise<string | null> {
  // Para compatibilidad con el código existente
  // Retorna el token JWT del localStorage
  const token = getToken();
  
  // Si no hay token y estamos en el navegador, verificar si hay un usuario guardado
  if (!token && typeof window !== 'undefined') {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      // Hay un usuario pero no hay token, probablemente el token expiró o fue eliminado
      // Redirigir al login para obtener un nuevo token
      console.warn('Usuario encontrado pero sin token válido. Redirigiendo al login...');
      setTimeout(() => {
        window.location.href = '/sign-in';
      }, 100);
    }
  }
  
  return token;
}

