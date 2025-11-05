# 🚀 Desplegar a Firebase Functions

Guía paso a paso para desplegar el backend a Firebase Functions.

## ⚡ Inicio Rápido

**Windows (PowerShell):**
```powershell
.\deploy-firebase.ps1
```

**Manual:**
```powershell
firebase login
cd functions
npm install
cd ..
firebase deploy --only functions
```

## 📋 Requisitos Previos

1. **Cuenta de Google/Firebase:**
   - Ve a https://console.firebase.google.com
   - Inicia sesión con tu cuenta de Google

2. **Firebase CLI instalado:**
   ```powershell
   npm install -g firebase-tools
   ```

## 🔧 Paso 1: Configurar Firebase

### 1.1 Autenticarse

```powershell
firebase login
```

Esto abrirá tu navegador para autenticarte.

### 1.2 Verificar Proyecto

```powershell
firebase projects:list
```

Verifica que tu proyecto `hipoteca-smart-id` aparezca en la lista.

### 1.3 Seleccionar Proyecto (si es necesario)

```powershell
firebase use hipoteca-smart-id
```

## 🔧 Paso 2: Inicializar Firestore (si no existe)

Si no tienes Firestore configurado:

```powershell
firebase init firestore
```

Selecciona:
- ✅ Usar Firestore
- ✅ Reglas de seguridad existentes: `firestore.rules`
- ✅ Índices existentes: `firestore.indexes.json`

## 📦 Paso 3: Instalar Dependencias

```powershell
cd functions
npm install
cd ..
```

## 🚀 Paso 4: Desplegar

### Opción A: Desplegar Todo

```powershell
firebase deploy
```

### Opción B: Solo Functions

```powershell
firebase deploy --only functions
```

### Opción C: Solo Firestore Rules

```powershell
firebase deploy --only firestore:rules
```

## 🔐 Paso 5: Configurar Variables de Entorno

Después del primer despliegue, configura el secreto JWT:

```powershell
firebase functions:secrets:set JWT_SECRET
```

Ingresa un secreto seguro cuando te lo pida.

O en la consola de Firebase:
1. Ve a Firebase Console → Functions → Configuración
2. Agrega variable de entorno `JWT_SECRET` con tu valor

## 📍 Paso 6: Obtener URL de la API

Después del despliegue, verás algo como:

```
✔  functions[api(europe-west1)]: Successful create operation.
Function URL (api): https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api
```

**Guarda esta URL** - la necesitarás para el frontend.

## 🌐 Paso 7: Actualizar Frontend para Producción

En el archivo `.env` del frontend (o variables de entorno):

```env
VITE_API_BASE_URL=https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api
```

O directamente en `src/lib/api.ts` puedes cambiar:

```typescript
const DEFAULT_FUNCTIONS_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD 
    ? 'https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api'
    : 'http://localhost:3001');
```

## ✅ Verificación

1. **Probar Health Check:**
   ```
   https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api/health
   ```

2. **Probar Login:**
   ```bash
   POST https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api/auth/login
   Body: {"email":"admin@hipoteca.com","password":"admin123"}
   ```

## 🔄 Actualizaciones Futuras

Para actualizar después de cambios:

```powershell
firebase deploy --only functions
```

## 📝 Estructura de URLs

- **Local:** `http://localhost:3001`
- **Producción:** `https://europe-west1-hipoteca-smart-id.cloudfunctions.net/api`

## ⚠️ Notas Importantes

1. **Firestore:** Asegúrate de que Firestore esté habilitado en tu proyecto Firebase
2. **Billing:** Firebase Functions tiene un plan gratuito generoso, pero verifica los límites
3. **CORS:** Ya está configurado para permitir todos los orígenes en producción
4. **Seguridad:** Cambia `JWT_SECRET` por un valor seguro en producción

## 🐛 Troubleshooting

**Error "Permission denied":**
- Verifica que estés autenticado: `firebase login`
- Verifica que tengas permisos en el proyecto

**Error "Functions deploy failed":**
- Revisa los logs: `firebase functions:log`
- Verifica que `functions/index.js` no tenga errores

**CORS errors:**
- Ya está configurado en el código
- Verifica que la URL sea correcta

