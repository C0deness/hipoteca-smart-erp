import mongoose from 'mongoose';

const mortgageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  clientId: { type: String, required: true },
  propertyValue: { type: Number },
  loanAmount: { type: Number },
  interestRate: { type: Number },
  term: { type: Number },
  monthlyPayment: { type: Number },
  status: { type: String, default: 'PENDING' },
  bank: { type: String },
  propertyAddress: { type: String },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

mortgageSchema.index({ id: 1 });
mortgageSchema.index({ clientId: 1 });

export const Mortgage = mongoose.model('Mortgage', mortgageSchema);

