import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import * as taskController from './controllers/taskController.js';
import * as feedbackController from './controllers/feedbackController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8002;

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.DBURL)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Task Routes
app.post('/task/createtask', taskController.createTask);
app.get('/task/getalltasks/:page/:size', taskController.getAllTasks);
app.get('/task/vectorsearch/:key', taskController.vectorSearch);
app.get('/task/gettask/:id', taskController.getTaskById);
app.put('/task/updatetask/:id', taskController.updateTask);
app.delete('/task/deletetask/:id', taskController.deleteTask);

// Feedback Routes
app.post('/feedback/submit', feedbackController.submit);
app.get('/feedback/all', feedbackController.getAll);
app.put('/feedback/reply/:id', feedbackController.reply);
app.delete('/feedback/delete/:id', feedbackController.remove);
app.get('/feedback/stats', feedbackController.stats);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', mongodb: mongoose.connection.readyState === 1 });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});