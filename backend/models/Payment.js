import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  clientId: { type: String, required: true },
  mortgageId: { type: String },
  amount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  status: { type: String, default: 'PENDING' },
  paymentMethod: { type: String },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: false });

paymentSchema.index({ id: 1 });
paymentSchema.index({ clientId: 1 });
paymentSchema.index({ mortgageId: 1 });
paymentSchema.index({ status: 1 });

export const Payment = mongoose.model('Payment', paymentSchema);

