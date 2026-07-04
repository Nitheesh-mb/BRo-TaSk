import client from './client';

export const getTasks = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status) params.append('status', filters.status);
  if (filters.priority) params.append('priority', filters.priority);
  if (filters.categoryId) params.append('categoryId', filters.categoryId);
  if (filters.search) params.append('search', filters.search);
  
  const { data } = await client.get(`/tasks?${params.toString()}`);
  return data;
};

export const createTask = async (taskData) => {
  const { data } = await client.post('/tasks', taskData);
  return data;
};

export const updateTask = async ({ id, ...taskData }) => {
  const { data } = await client.put(`/tasks/${id}`, taskData);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await client.delete(`/tasks/${id}`);
  return data;
};

export const reorderTask = async ({ id, order }) => {
  const { data } = await client.patch(`/tasks/${id}/reorder`, { order });
  return data;
};

export const getTaskStats = async () => {
  const { data } = await client.get('/tasks/stats');
  return data;
};
