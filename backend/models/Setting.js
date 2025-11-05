import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  section: { type: String, required: true, unique: true },
  data: { type: mongoose.Schema.Types.Mixed },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

settingSchema.index({ section: 1 });

export const Setting = mongoose.model('Setting', settingSchema);

