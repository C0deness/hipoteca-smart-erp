import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  company: { type: String },
  position: { type: String },
  source: { type: String, default: 'OTHER' },
  status: { type: String, default: 'NEW' },
  priority: { type: String, default: 'MEDIUM' },
  score: { type: Number, default: 0 },
  notes: { type: String },
  estimatedValue: { type: Number },
  lastContact: { type: Date },
  nextFollowUp: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

leadSchema.index({ id: 1 });
leadSchema.index({ status: 1 });
leadSchema.index({ createdAt: -1 });

export const Lead = mongoose.model('Lead', leadSchema);

