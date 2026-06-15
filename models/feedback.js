import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  studentEmail: { type: String, required: true },
  studentId: { type: Number, required: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'reviewed', 'resolved', 'rejected'],
    default: 'pending'
  },
  reply: { type: String, default: null },
  repliedBy: { type: String, default: null },
  repliedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model('Feedback', feedbackSchema);