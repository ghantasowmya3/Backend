import Task from '../models/tasks.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const SECRETE_KEY = process.env.SECRETE_KEY;

// Helper function to verify token and get user info
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, SECRETE_KEY);
    return { valid: true, data: decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// Create a new task
export const createTask = async (taskData, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const userData = tokenCheck.data;
    
    const newTask = new Task({
      title: taskData.title,
      description: taskData.description,
      assignedto: taskData.assignedto,
      priority: taskData.priority || 0,
      deadline: taskData.deadline,
      status: taskData.status || 0,
      createdby: userData.crid,  // Get user ID from JWT token
      createdat: new Date(),
      updatedat: new Date()
    });

    const savedTask = await newTask.save();
    return { code: 200, message: 'Task created successfully', data: savedTask };
  } catch (error) {
    console.error('Create task error:', error);
    return { code: 500, message: error.message };
  }
};

// Get all tasks with pagination
export const getAllTasks = async (page, size, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const userData = tokenCheck.data;
    const pageNum = parseInt(page) || 1;
    const sizeNum = parseInt(size) || 10;
    const skip = (pageNum - 1) * sizeNum;

    let query = {};
    
    // If user is not admin (role !== 3), show only tasks assigned to them or created by them
    if (userData.role !== 3) {
      query = {
        $or: [
          { assignedto: userData.crid },
          { createdby: userData.crid }
        ]
      };
    }

    const tasks = await Task.find(query)
      .sort({ createdat: -1 })
      .skip(skip)
      .limit(sizeNum);
    
    const total = await Task.countDocuments(query);

    return { 
      code: 200, 
      data: tasks, 
      total: total,
      page: pageNum,
      size: sizeNum
    };
  } catch (error) {
    console.error('Get all tasks error:', error);
    return { code: 500, message: error.message };
  }
};

// Get task by ID
export const getTaskById = async (taskId, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return { code: 404, message: 'Task not found' };
    }

    return { code: 200, data: task };
  } catch (error) {
    console.error('Get task by ID error:', error);
    return { code: 500, message: error.message };
  }
};

// Update task
export const updateTask = async (taskId, updateData, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const existingTask = await Task.findById(taskId);
    if (!existingTask) {
      return { code: 404, message: 'Task not found' };
    }

    updateData.updatedat = new Date();
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return { code: 200, message: 'Task updated successfully', data: updatedTask };
  } catch (error) {
    console.error('Update task error:', error);
    return { code: 500, message: error.message };
  }
};

// Delete task
export const deleteTask = async (taskId, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const deletedTask = await Task.findByIdAndDelete(taskId);
    if (!deletedTask) {
      return { code: 404, message: 'Task not found' };
    }

    return { code: 200, message: 'Task deleted successfully' };
  } catch (error) {
    console.error('Delete task error:', error);
    return { code: 500, message: error.message };
  }
};

// Vector search (text search on title, description, deadline)
export const vectorSearch = async (keyword, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const userData = tokenCheck.data;
    
    let query = {
      $or: [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { deadline: { $regex: keyword, $options: 'i' } }
      ]
    };

    // If user is not admin, show only relevant tasks
    if (userData.role !== 3) {
      query = {
        $and: [
          query,
          {
            $or: [
              { assignedto: userData.crid },
              { createdby: userData.crid }
            ]
          }
        ]
      };
    }

    const tasks = await Task.find(query).sort({ createdat: -1 });
    return { code: 200, data: tasks };
  } catch (error) {
    console.error('Vector search error:', error);
    return { code: 500, message: error.message };
  }
};

// Get tasks by assigned user
export const getTasksByUser = async (userId, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const tasks = await Task.find({ assignedto: userId }).sort({ createdat: -1 });
    return { code: 200, data: tasks };
  } catch (error) {
    console.error('Get tasks by user error:', error);
    return { code: 500, message: error.message };
  }
};

// Get tasks by status
export const getTasksByStatus = async (status, token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const tasks = await Task.find({ status: parseInt(status) }).sort({ createdat: -1 });
    return { code: 200, data: tasks };
  } catch (error) {
    console.error('Get tasks by status error:', error);
    return { code: 500, message: error.message };
  }
};

// Get task statistics
export const getTaskStats = async (token) => {
  try {
    const tokenCheck = verifyToken(token);
    if (!tokenCheck.valid) {
      return { code: 401, message: 'Invalid token' };
    }

    const userData = tokenCheck.data;
    let query = {};

    if (userData.role !== 3) {
      query = {
        $or: [
          { assignedto: userData.crid },
          { createdby: userData.crid }
        ]
      };
    }

    const total = await Task.countDocuments(query);
    const completed = await Task.countDocuments({ ...query, status: 2 });
    const inProgress = await Task.countDocuments({ ...query, status: 1 });
    const pending = await Task.countDocuments({ ...query, status: 0 });
    const highPriority = await Task.countDocuments({ ...query, priority: 1 });

    return {
      code: 200,
      data: {
        total,
        completed,
        inProgress,
        pending,
        highPriority,
        completionRate: total > 0 ? ((completed / total) * 100).toFixed(1) : 0
      }
    };
  } catch (error) {
    console.error('Get task stats error:', error);
    return { code: 500, message: error.message };
  }
};