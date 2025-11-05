import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  leader: { 
    id: { type: String },
    name: { type: String },
    email: { type: String },
  },
  members: [{
    id: { type: String },
    name: { type: String },
    email: { type: String },
    role: { type: String, default: 'member' }, // member, admin, etc.
    joinedAt: { type: Date, default: Date.now },
  }],
  department: { type: String },
  status: { type: String, default: 'active' }, // active, inactive, archived
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

teamSchema.index({ id: 1 });
teamSchema.index({ status: 1 });
teamSchema.index({ 'leader.id': 1 });
teamSchema.index({ createdAt: -1 });

export const Team = mongoose.model('Team', teamSchema);

