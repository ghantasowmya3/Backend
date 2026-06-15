import Feedback from '../models/feedback.js';
import jwt from 'jsonwebtoken';

// Hardcoded secret key (must match Spring Boot)
const SECRETE_KEY = 'mySuperSecretKeyForJWTTokenGeneration2024ThatIsLongEnough';

// Submit new feedback
export const submitFeedback = async (feedbackData, token) => {
  try {
    const tokenData = jwt.verify(token, SECRETE_KEY);
    console.log('Token verified for user:', tokenData.email);
    
    const feedback = new Feedback({
      ...feedbackData,
      studentId: tokenData.crid,
      studentEmail: tokenData.email,
      studentName: tokenData.fullname || tokenData.email.split('@')[0]
    });
    
    await feedback.save();
    return { code: 200, message: 'Feedback submitted successfully', data: feedback };
  } catch (error) {
    console.error('Submit feedback error:', error.message);
    return { code: 500, message: error.message };
  }
};

// Get all feedbacks
export const getAllFeedbacks = async (token) => {
  try {
    const tokenData = jwt.verify(token, SECRETE_KEY);
    let query = {};
    
    if (tokenData.role === 1) {
      query.studentEmail = tokenData.email;
    }
    
    const feedbacks = await Feedback.find(query).sort({ createdAt: -1 });
    return { code: 200, data: feedbacks };
  } catch (error) {
    console.error('Get feedbacks error:', error.message);
    return { code: 500, message: error.message };
  }
};

// Reply to feedback
export const replyToFeedback = async (feedbackId, reply, token) => {
  try {
    const tokenData = jwt.verify(token, SECRETE_KEY);
    
    if (tokenData.role === 1) {
      return { code: 403, message: 'Students cannot reply to feedback' };
    }
    
    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) {
      return { code: 404, message: 'Feedback not found' };
    }
    
    feedback.reply = reply;
    feedback.status = 'resolved';
    feedback.repliedBy = tokenData.email;
    feedback.repliedAt = new Date();
    feedback.updatedAt = new Date();
    
    await feedback.save();
    return { code: 200, message: 'Reply added successfully', data: feedback };
  } catch (error) {
    console.error('Reply to feedback error:', error.message);
    return { code: 500, message: error.message };
  }
};

// Delete feedback
export const deleteFeedback = async (feedbackId, token) => {
  try {
    const tokenData = jwt.verify(token, SECRETE_KEY);
    
    if (tokenData.role !== 3) {
      return { code: 403, message: 'Only Admin can delete feedback' };
    }
    
    const feedback = await Feedback.findByIdAndDelete(feedbackId);
    if (!feedback) {
      return { code: 404, message: 'Feedback not found' };
    }
    
    return { code: 200, message: 'Feedback deleted successfully' };
  } catch (error) {
    console.error('Delete feedback error:', error.message);
    return { code: 500, message: error.message };
  }
};

// Get feedback statistics
export const getFeedbackStats = async (token) => {
  try {
    const tokenData = jwt.verify(token, SECRETE_KEY);
    
    let matchQuery = {};
    if (tokenData.role === 1) {
      matchQuery.studentEmail = tokenData.email;
    }
    
    const stats = await Feedback.aggregate([
      { $match: matchQuery },
      { $group: {
        _id: null,
        total: { $sum: 1 },
        avgRating: { $avg: '$rating' },
        pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } }
      }}
    ]);
    
    return { code: 200, data: stats[0] || { total: 0, avgRating: 0, pending: 0, resolved: 0 } };
  } catch (error) {
    console.error('Get feedback stats error:', error.message);
    return { code: 500, message: error.message };
  }
};