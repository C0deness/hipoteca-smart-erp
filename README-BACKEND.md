# Backend Hipoteca Smart ERP

Backend simple con Express que funciona tanto en desarrollo local como en producción.

## Inicio Rápido

### Desarrollo Local

1. **Instalar dependencias:**
```bash
cd backend
npm install
```

2. **Iniciar el servidor:**
```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3001`

### Credenciales de Prueba

- Email: `admin@hipoteca.com`
- Password: `admin123`

## Estructura

```
backend/
├── server.js          # Servidor Express principal
├── package.json       # Dependencias
└── .env.example       # Plantilla de variables de entorno
```

## API Endpoints

### Autenticación
- `POST /auth/login` - Iniciar sesión
- `GET /auth/me` - Obtener usuario actual (requiere token)

### Clientes
- `GET /clients` - Listar clientes
- `POST /clients` - Crear cliente
- `GET /clients/:id` - Obtener cliente
- `PUT /clients/:id` - Actualizar cliente
- `DELETE /clients/:id` - Eliminar cliente

### Otros
- `GET /health` - Health check
- `GET /analytics/stats` - Estadísticas
- `GET /payments` - Listar pagos
- `POST /payments` - Crear pago
- `GET /notifications` - Notificaciones

## Despliegue a Producción

### Opción 1: Firebase Functions
```bash
firebase init functions
# Copiar server.js a functions/src/index.ts
# Adaptar para Firebase Functions
firebase deploy --only functions
```

### Opción 2: Vercel / Railway
```bash
# Configurar variables de entorno
# Hacer push a GitHub
# Conectar con Vercel/Railway
```

### Opción 3: Servidor propio
```bash
npm start
```

## Variables de Entorno

Crear archivo `.env` en `backend/`:

```env
PORT=3001
NODE_ENV=production
JWT_SECRET=tu-secret-key-muy-segura
ALLOWED_ORIGINS=https://tu-dominio.com
```

