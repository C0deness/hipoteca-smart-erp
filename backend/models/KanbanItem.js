import mongoose from 'mongoose';

const kanbanItemSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  column: { type: String, required: true }, // pending, in-process, documents, review, closed
  mortgageId: { type: String }, // ID de la hipoteca si existe
  clientId: { type: String }, // ID del cliente
  clientName: { type: String },
  loanAmount: { type: Number, default: 0 },
  closingDate: { type: Date },
  status: { type: String },
  isClient: { type: Boolean, default: false }, // true si es cliente sin hipoteca
  order: { type: Number, default: 0 }, // Orden dentro de la columna
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

// Índices para búsquedas rápidas
kanbanItemSchema.index({ id: 1 }, { unique: true });
kanbanItemSchema.index({ column: 1 });
kanbanItemSchema.index({ mortgageId: 1 });
kanbanItemSchema.index({ clientId: 1 });
kanbanItemSchema.index({ column: 1, order: 1 }); // Para ordenar por columna

export const KanbanItem = mongoose.models.KanbanItem || mongoose.model('KanbanItem', kanbanItemSchema);

