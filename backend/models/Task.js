import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  status: { type: String, default: 'PENDING' },
  priority: { type: String, default: 'MEDIUM' },
  clientId: { type: String },
  dueDate: { type: Date },
  assignedTo: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

taskSchema.index({ id: 1 });
taskSchema.index({ clientId: 1 });
taskSchema.index({ status: 1 });

export const Task = mongoose.model('Task', taskSchema);

