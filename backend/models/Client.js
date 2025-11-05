import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  dni: { type: String },
  address: { type: String },
  city: { type: String },
  postalCode: { type: String },
  country: { type: String },
  status: { type: String, default: 'ACTIVE' },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

// Índice para búsquedas rápidas
clientSchema.index({ id: 1 });
clientSchema.index({ email: 1 });

export const Client = mongoose.model('Client', clientSchema);

