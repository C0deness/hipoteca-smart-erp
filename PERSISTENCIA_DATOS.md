# 📊 Persistencia de Datos en MongoDB Atlas

## ✅ Estado Actual

El sistema **ya está completamente configurado** para usar persistencia de datos en MongoDB Atlas. Todos los datos se guardan permanentemente en la base de datos.

## 🗄️ Entidades con Persistencia

### Modelos Implementados

1. **User** (`backend/models/User.js`)
   - Usuarios del sistema
   - Contraseñas hasheadas con bcrypt
   - Roles: ADMIN, USER, MANAGER, AGENT

2. **Client** (`backend/models/Client.js`)
   - Clientes del sistema
   - IDs únicos de 6 dígitos

3. **Mortgage** (`backend/models/Mortgage.js`)
   - Hipotecas asociadas a clientes

4. **Task** (`backend/models/Task.js`)
   - Tareas del sistema

5. **Payment** (`backend/models/Payment.js`)
   - Pagos realizados

6. **Document** (`backend/models/Document.js`)
   - Documentos subidos

7. **Notification** (`backend/models/Notification.js`)
   - Notificaciones del sistema

8. **Setting** (`backend/models/Setting.js`)
   - Configuraciones del sistema

9. **Lead** (`backend/models/Lead.js`)
   - Leads potenciales

10. **Team** (`backend/models/Team.js`)
    - Equipos y miembros

## 🔧 Configuración

### Variables de Entorno

**Archivo**: `backend/.env`

```env
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/nombre-db?retryWrites=true&w=majority
JWT_SECRET=tu-secret-key-segura
PORT=3001
NODE_ENV=development
```

### Conexión a MongoDB

- **Archivo**: `backend/db.js`
- **Características**:
  - Conexión con pool de conexiones
  - Reconexión automática
  - Cache de conexión para evitar múltiples conexiones
  - Timeouts configurados

## 📝 Operaciones CRUD

Todas las operaciones CRUD usan MongoDB:

- **CREATE**: `new Model({...}).save()`
- **READ**: `Model.find()`, `Model.findOne()`
- **UPDATE**: `Model.findOneAndUpdate()`
- **DELETE**: `Model.findOneAndDelete()`

## ✅ Verificación de Persistencia

### Script de Verificación

```bash
cd backend
node scripts/verify-persistence.js
```

Este script:
- Verifica la conexión a MongoDB
- Cuenta documentos en cada colección
- Crea un documento de prueba
- Verifica que se guardó correctamente
- Elimina el documento de prueba

### Verificación Manual

1. **Crear un dato** (cliente, usuario, etc.)
2. **Reiniciar el servidor backend**
3. **Verificar que el dato sigue existiendo**

## 🔍 Endpoints que Persisten Datos

Todos los endpoints POST, PUT y DELETE guardan datos en MongoDB:

- ✅ `POST /auth/register` - Crea usuarios
- ✅ `POST /clients` - Crea clientes
- ✅ `POST /mortgages` - Crea hipotecas
- ✅ `POST /tasks` - Crea tareas
- ✅ `POST /payments` - Crea pagos
- ✅ `POST /documents` - Crea documentos
- ✅ `POST /notifications` - Crea notificaciones
- ✅ `POST /leads` - Crea leads
- ✅ `POST /teams` - Crea equipos
- ✅ `PUT /users/:id` - Actualiza usuarios
- ✅ `PUT /clients/:id` - Actualiza clientes
- ✅ ... (todos los endpoints de actualización)
- ✅ `DELETE /users/:id` - Elimina usuarios
- ✅ ... (todos los endpoints de eliminación)

## 🚀 Características de Persistencia

### 1. Índices Únicos
- Todos los modelos tienen índices únicos en `id`
- Los usuarios tienen índice único en `email`
- Optimización de búsquedas

### 2. Timestamps Automáticos
- `createdAt`: Fecha de creación
- `updatedAt`: Fecha de última actualización

### 3. Validaciones
- Campos requeridos validados
- Tipos de datos validados
- Enums para valores específicos

### 4. Reconexión Automática
- Si MongoDB se desconecta, el sistema intenta reconectar automáticamente
- Los eventos de conexión se monitorean

## 📊 Monitoreo

### Logs de Conexión

El servidor muestra:
- ✓ Estado de conexión a MongoDB
- ✓ Base de datos conectada
- ✓ Modelos disponibles
- ✓ Colecciones creadas

### Health Check

```bash
GET http://localhost:3001/health
```

Respuesta:
```json
{
  "ok": true,
  "service": "hipoteca-smart-backend",
  "ts": 1234567890,
  "mongodb": "connected" | "disconnected"
}
```

## ⚠️ Importante

1. **MongoDB Atlas Whitelist**: Asegúrate de que la IP de tu servidor esté en la whitelist de MongoDB Atlas
2. **Variables de Entorno**: El archivo `.env` debe estar configurado correctamente
3. **Backups**: MongoDB Atlas tiene backups automáticos, pero considera configurar backups adicionales
4. **Índices**: Los índices se crean automáticamente al guardar el primer documento

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt (10 salt rounds)
- JWT tokens para autenticación
- Control de acceso basado en roles
- Validación de datos en el backend

## 📈 Rendimiento

- Pool de conexiones configurado (max 10)
- Índices para búsquedas rápidas
- Timeouts configurados para evitar conexiones colgadas
- Cache de conexión para evitar conexiones múltiples

## ✅ Resumen

**Todos los datos se guardan persistentemente en MongoDB Atlas.**

- ✅ No hay datos en memoria
- ✅ Todos los CRUD usan MongoDB
- ✅ Los datos persisten después de reiniciar el servidor
- ✅ Reconexión automática si hay problemas de conexión
- ✅ Validaciones y seguridad implementadas

