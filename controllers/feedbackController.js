import { submitFeedback, getAllFeedbacks, replyToFeedback, deleteFeedback, getFeedbackStats } from '../services/feedbackService.js';

export const submit = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const result = await submitFeedback(req.body, token);
  res.json(result);
};

export const getAll = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const result = await getAllFeedbacks(token);
  res.json(result);
};

export const reply = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { id } = req.params;
  const { reply } = req.body;
  const result = await replyToFeedback(id, reply, token);
  res.json(result);
};

export const remove = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { id } = req.params;
  const result = await deleteFeedback(id, token);
  res.json(result);
};

export const stats = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const result = await getFeedbackStats(token);
  res.json(result);
};