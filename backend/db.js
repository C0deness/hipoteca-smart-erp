import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Por favor define la variable MONGODB_URI en tu archivo .env');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Mantener hasta 10 conexiones socket
      serverSelectionTimeoutMS: 5000, // Mantener corto para fallar rápido
      socketTimeoutMS: 45000, // Cerrar sockets después de 45 segundos de inactividad
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✓ Conectado a MongoDB Atlas');
      console.log(`✓ Base de datos: ${mongoose.connection.name}`);
      console.log(`✓ Host: ${mongoose.connection.host}`);
      return mongoose;
    }).catch((error) => {
      console.error('❌ Error de conexión a MongoDB:', error);
      cached.promise = null;
      throw error;
    });
  }

  try {
    cached.conn = await cached.promise;
    // Verificar que la conexión esté activa
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Conexión a MongoDB no está activa');
    }
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;

