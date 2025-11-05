# 🚀 Inicio Rápido - Hipoteca Smart ERP

## Arquitectura Nueva (Express + JWT)

Hemos simplificado completamente el backend. Ahora usa **Express** con autenticación **JWT**, mucho más simple y fácil de mantener.

## ⚡ Inicio Rápido

### 1. Iniciar el Backend

```powershell
.\start-backend.ps1
```

O manualmente:
```powershell
cd backend
npm install
npm run dev
```

El backend estará en: `http://localhost:3001`

### 2. Iniciar el Frontend

En otra terminal:
```powershell
npm run dev
```

El frontend estará en: `http://localhost:5173` (o el puerto que Vite asigne)

## 🔐 Credenciales de Prueba

- **Email:** `admin@hipoteca.com`
- **Password:** `admin123`

## 📁 Estructura del Proyecto

```
hipoteca-smart-erp/
├── backend/              # Servidor Express
│   ├── server.js        # Código principal del servidor
│   ├── package.json     # Dependencias
│   └── .env.example     # Variables de entorno
├── src/                  # Frontend React
│   ├── lib/
│   │   ├── api.ts       # Cliente API
│   │   └── auth.ts      # Autenticación
│   └── ...
└── start-backend.ps1    # Script para iniciar backend
```

## 🎯 Ventajas de esta Arquitectura

✅ **Simple:** Sin emuladores complicados de Firebase  
✅ **Rápido:** Inicio inmediato con `npm run dev`  
✅ **Fácil de depurar:** Código claro y directo  
✅ **Portátil:** Funciona en cualquier hosting  
✅ **Escalable:** Fácil migrar a producción

## 🚢 Despliegue a Producción

### Opción 1: Vercel / Railway (Recomendado)
1. Sube el código a GitHub
2. Conecta con Vercel/Railway
3. Configura variables de entorno
4. ¡Listo!

### Opción 2: Firebase Functions
1. Adapta `server.js` a formato Firebase Functions
2. `firebase deploy --only functions`

### Opción 3: Servidor Propio
1. Configura variables de entorno
2. `npm start` en producción

## 🔧 Variables de Entorno

Crea `backend/.env`:

```env
PORT=3001
NODE_ENV=production
JWT_SECRET=tu-secret-key-muy-segura
ALLOWED_ORIGINS=https://tu-dominio.com
```

## 📝 Próximos Pasos

1. Agregar más endpoints según necesites
2. Conectar con una base de datos real (PostgreSQL, MongoDB, etc.)
3. Agregar autenticación con Google/Apple si lo necesitas
4. Desplegar a producción

## ❓ Solución de Problemas

**Backend no inicia:**
- Verifica que el puerto 3001 no esté ocupado
- Ejecuta `cd backend && npm install`

**Frontend no conecta:**
- Verifica que el backend esté corriendo
- Revisa la consola del navegador para errores
- Verifica que `VITE_API_BASE_URL` apunte a `http://localhost:3001`

