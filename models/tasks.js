import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  assignedto: { type: Number, required: true },
  priority: { type: Number, default: 0 }, // 0 = normal, 1 = high
  deadline: { type: String },
  status: { type: Number, default: 0 }, // 0 = assigned, 1 = in-progress, 2 = completed
  createdby: { type: Number, required: true },
  createdat: { type: Date, default: Date.now },
  updatedat: { type: Date, default: Date.now }
});

export default mongoose.model('Task', taskSchema);