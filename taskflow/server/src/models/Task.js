import mongoose from 'mongoose';
import { STATUSES, PRIORITIES } from '../services/taskValidation.js';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 1000 },
  status: { type: String, enum: STATUSES, default: 'pending' },
  priority: { type: String, enum: PRIORITIES, default: 'medium' },
  dueDate: { type: String, default: null }
}, { timestamps: true, versionKey: false });
taskSchema.index({ status: 1, createdAt: -1 });
export default mongoose.model('Task', taskSchema);
