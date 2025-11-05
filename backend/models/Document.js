import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  clientId: { type: String },
  name: { type: String, required: true },
  type: { type: String },
  fileName: { type: String },
  fileUrl: { type: String },
  fileSize: { type: Number },
  mimeType: { type: String },
  status: { type: String, default: 'PENDING' },
  uploadedAt: { type: Date },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false, strict: false });

// Crear índices de forma segura
try {
  documentSchema.index({ id: 1 }, { unique: true });
  documentSchema.index({ clientId: 1 });
  documentSchema.index({ type: 1 });
} catch (error) {
  console.warn('Error creando índices de Document:', error.message);
}

// Evitar re-compilar el modelo si ya existe
export const Document = mongoose.models.Document || mongoose.model('Document', documentSchema);

