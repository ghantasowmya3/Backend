import { 
  createTask as createTaskService,
  getAllTasks as getAllTasksService,
  getTaskById as getTaskByIdService,
  updateTask as updateTaskService,
  deleteTask as deleteTaskService,
  vectorSearch as vectorSearchService
} from '../services/taskService.js';

export const createTask = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const result = await createTaskService(req.body, token);
  res.json(result);
};

export const getAllTasks = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { page, size } = req.params;
  const result = await getAllTasksService(page, size, token);
  res.json(result);
};

export const getTaskById = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { id } = req.params;
  const result = await getTaskByIdService(id, token);
  res.json(result);
};

export const updateTask = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { id } = req.params;
  const result = await updateTaskService(id, req.body, token);
  res.json(result);
};

export const deleteTask = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { id } = req.params;
  const result = await deleteTaskService(id, token);
  res.json(result);
};

export const vectorSearch = async (req, res) => {
  const token = req.headers.token;
  if (!token) {
    return res.json({ code: 401, message: 'Token missing' });
  }
  const { key } = req.params;
  const result = await vectorSearchService(key, token);
  res.json(result);
};