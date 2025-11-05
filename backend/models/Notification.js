import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, required: true, enum: ['INFO', 'SUCCESS', 'WARNING', 'ERROR'] },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  userId: { type: String },
  category: { type: String },
  priority: { type: String },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: false, strict: false });

// Crear índices de forma segura
try {
  notificationSchema.index({ id: 1 }, { unique: true });
  notificationSchema.index({ userId: 1 });
  notificationSchema.index({ read: 1 });
  notificationSchema.index({ createdAt: -1 });
} catch (error) {
  console.warn('Error creando índices de Notification:', error.message);
}

// Evitar re-compilar el modelo si ya existe
export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

