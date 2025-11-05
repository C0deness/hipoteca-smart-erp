# 📋 Documentación del Sistema de Notificaciones

## 🏗️ Arquitectura General

El sistema de notificaciones está implementado con una arquitectura **cliente-servidor** usando:
- **Backend**: Express.js + MongoDB (Mongoose)
- **Frontend**: React + TanStack Query (React Query)
- **Base de datos**: MongoDB Atlas

---

## 📦 Modelo de Datos

### Esquema de Notificación (MongoDB)

**Ubicación**: `backend/models/Notification.js`

```javascript
{
  id: String (único, requerido),
  type: String (enum: 'INFO', 'SUCCESS', 'WARNING', 'ERROR', requerido),
  title: String (requerido),
  message: String (requerido),
  read: Boolean (default: false),
  userId: String (opcional),
  category: String (opcional),
  priority: String (opcional),
  createdAt: Date (default: Date.now)
}
```

### Índices de MongoDB
- `id` (único)
- `userId` (para búsquedas por usuario)
- `read` (para filtrar leídas/no leídas)
- `createdAt` (para ordenar por fecha)

---

## 🔌 API Endpoints (Backend)

### Base URL
- Desarrollo: `http://localhost:3001`
- Producción: Variable de entorno `VITE_API_BASE_URL`

### Endpoints Disponibles

#### 1. **GET `/notifications`**
- **Descripción**: Obtiene todas las notificaciones
- **Autenticación**: Requerida (JWT Bearer Token)
- **Respuesta**: 
  ```json
  {
    "items": [
      {
        "id": "123456",
        "type": "INFO",
        "title": "Título",
        "message": "Mensaje",
        "read": false,
        "userId": "user123",
        "category": "MORTGAGE",
        "priority": "HIGH",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
  ```
- **Ordenamiento**: Por fecha descendente (más recientes primero)

#### 2. **POST `/notifications`**
- **Descripción**: Crea una nueva notificación
- **Autenticación**: Requerida (JWT Bearer Token)
- **Body**:
  ```json
  {
    "type": "INFO" | "SUCCESS" | "WARNING" | "ERROR",
    "title": "Título de la notificación",
    "message": "Mensaje de la notificación",
    "userId": "user123" (opcional),
    "category": "MORTGAGE" (opcional),
    "priority": "HIGH" (opcional)
  }
  ```
- **Validaciones**:
  - `type`, `title`, `message` son requeridos
  - `type` debe ser uno de: INFO, SUCCESS, WARNING, ERROR

#### 3. **PUT `/notifications/:id/read`**
- **Descripción**: Marca una notificación como leída
- **Autenticación**: Requerida (JWT Bearer Token)
- **Parámetros**: `id` (ID de la notificación)
- **Respuesta**: Notificación actualizada

---

## 🎣 Hooks de React (Frontend)

### Ubicación: `src/features/notifications/hooks.ts`

#### 1. **`useNotifications()`**
- **Descripción**: Hook para obtener todas las notificaciones
- **Retorna**: 
  - `data`: Array de notificaciones
  - `isLoading`: Estado de carga
  - `error`: Error si existe
- **Uso**:
  ```typescript
  const { data: notifications = [], isLoading } = useNotifications()
  ```

#### 2. **`useMarkNotificationRead()`**
- **Descripción**: Hook para marcar una notificación como leída
- **Retorna**: Mutation object de React Query
- **Uso**:
  ```typescript
  const markRead = useMarkNotificationRead()
  await markRead.mutateAsync(notificationId)
  ```

---

## 🎨 Componentes Frontend

### 1. **NotificationsDropdown**
**Ubicación**: `src/components/notifications-dropdown.tsx`

- **Funcionalidad**: 
  - Muestra todas las notificaciones en un dropdown
  - Ordenadas por fecha (más recientes primero)
  - Badge con contador de no leídas
  - Botón para marcar todas como leídas
  - Botón para navegar a la página completa
- **Integración**: Se encuentra en el `UnifiedHeader` (topbar)

### 2. **Notifications Page**
**Ubicación**: `src/features/notifications/index.tsx`

- **Funcionalidad**:
  - Tabla completa de notificaciones
  - Filtros: Tipo, Estado (leídas/no leídas), Categoría
  - Botón bulk para marcar todas como leídas
  - Acciones individuales para marcar como leída
- **Acceso**: Solo desde el dropdown (no está en el sidebar)

---

## 🔄 Flujo de Datos

```
1. Usuario realiza acción → Backend genera notificación
   ↓
2. POST /notifications → Guarda en MongoDB
   ↓
3. Frontend usa useNotifications() → GET /notifications
   ↓
4. React Query cachea los datos
   ↓
5. Componentes muestran notificaciones
   ↓
6. Usuario marca como leída → PUT /notifications/:id/read
   ↓
7. React Query invalida cache → Refresca automáticamente
```

---

## 📝 Tipos de Notificaciones

### Tipos (type)
- `INFO`: Información general (azul)
- `SUCCESS`: Operación exitosa (verde)
- `WARNING`: Advertencia (amarillo)
- `ERROR`: Error (rojo)

### Categorías (category)
- `MORTGAGE`: Relacionadas con hipotecas
- `PAYMENT`: Relacionadas con pagos
- `DOCUMENT`: Relacionadas con documentos
- `SYSTEM`: Notificaciones del sistema
- `MEETING`: Reuniones
- `CLIENT`: Clientes

### Prioridades (priority)
- `HIGH`: Alta prioridad
- `MEDIUM`: Prioridad media
- `LOW`: Prioridad baja

---

## 🚀 Cómo Crear una Notificación

### Desde el Frontend

```typescript
import { api } from '@/lib/api'
import { getIdToken } from '@/lib/auth'

const token = await getIdToken(true)

await api.notifications.create(token, {
  type: 'INFO',
  title: 'Nueva hipoteca creada',
  message: 'Se ha creado una nueva hipoteca para el cliente',
  category: 'MORTGAGE',
  priority: 'MEDIUM',
  userId: 'user123' // opcional
})
```

### Desde el Backend

```javascript
const newNotification = new Notification({
  id: generateId(),
  type: 'SUCCESS',
  title: 'Pago procesado',
  message: 'El pago se ha procesado correctamente',
  read: false,
  userId: userId,
  category: 'PAYMENT',
  priority: 'HIGH',
  createdAt: new Date()
})
await newNotification.save()
```

---

## 🔐 Autenticación

Todas las peticiones requieren un **JWT Bearer Token**:

```javascript
Authorization: Bearer <token>
```

El token se obtiene del localStorage (`hipoteca_smart_token`) y se envía automáticamente en todas las peticiones.

---

## 📊 Estado y Cache

- **React Query** maneja el cache automáticamente
- Cuando se marca una notificación como leída, se invalida el cache y se refrescan los datos
- Las notificaciones se ordenan por `createdAt` descendente

---

## 🛠️ Configuración

### Variables de Entorno

**Backend** (`backend/.env`):
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=tu-secret-key
```

**Frontend** (`.env`):
```
VITE_API_BASE_URL=http://localhost:3001
```

---

## 📍 Archivos Clave

- **Modelo**: `backend/models/Notification.js`
- **API Backend**: `backend/server.js` (líneas 515-615)
- **API Frontend**: `src/lib/api.ts` (líneas 121-124)
- **Hooks**: `src/features/notifications/hooks.ts`
- **Componente Dropdown**: `src/components/notifications-dropdown.tsx`
- **Página Completa**: `src/features/notifications/index.tsx`
- **Ruta**: `src/routes/_authenticated/notifications/index.tsx`

---

## 🔍 Características Adicionales

1. **Manejo de Errores**: Si hay error de conexión a MongoDB, devuelve array vacío en lugar de error 500
2. **Validación**: Backend valida campos requeridos y tipos permitidos
3. **Índices**: Optimizados para búsquedas por usuario y estado de lectura
4. **UI**: Notificaciones no leídas se resaltan visualmente
5. **Bulk Actions**: Marcar múltiples notificaciones como leídas de una vez

---

## 📝 Notas de Implementación

- El sistema usa `strict: false` en el modelo para permitir campos adicionales
- Los IDs se generan con `generateId()` (función helper en el backend)
- Las notificaciones se ordenan por fecha descendente automáticamente
- El dropdown muestra todas las notificaciones, no solo las no leídas
- La página de notificaciones está oculta del sidebar (solo accesible desde el dropdown)

