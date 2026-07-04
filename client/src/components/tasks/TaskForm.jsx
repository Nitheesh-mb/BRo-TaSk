import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { createTask, updateTask } from '../../api/tasks';
import { getCategories } from '../../api/categories';

export const TaskForm = ({ task = null, onClose }) => {
  const isEditing = !!task;
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    categoryId: '',
    subtasks: []
  });

  const [newSubtask, setNewSubtask] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        categoryId: task.categoryId?._id || task.categoryId || '',
        subtasks: task.subtasks || []
      });
    }
  }, [task]);

  const mutation = useMutation({
    mutationFn: isEditing ? updateTask : createTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      queryClient.invalidateQueries(['dashboard-stats']);
      toast.success(isEditing ? 'Task updated!' : 'Task created!');
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Something went wrong');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error('Title is required');
    
    mutation.mutate(isEditing ? { id: task._id, ...formData } : formData);
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    setFormData(prev => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: newSubtask.trim(), completed: false }]
    }));
    setNewSubtask('');
  };

  const removeSubtask = (index) => {
    setFormData(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Task Title"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
        autoFocus
      />
      
      <Input
        type="textarea"
        label="Description (Optional)"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        rows={3}
      />
      
      <div className="grid grid-cols-2 gap-4">
        <Input
          type="select"
          label="Priority"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
        >
          <option value="low">Low 🟢</option>
          <option value="medium">Medium 🟡</option>
          <option value="high">High 🔴</option>
        </Input>
        
        <Input
          type="select"
          label="Status"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </Input>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          type="date"
          label="Due Date"
          value={formData.dueDate}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
        />
        
        <Input
          type="select"
          label="Category"
          value={formData.categoryId}
          onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
        >
          <option value="">No Category</option>
          {categories?.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </Input>
      </div>

      <div className="border-t border-border mt-2 pt-4">
        <label className="input-label mb-2 block">Subtasks</label>
        <div className="flex gap-2 mb-3">
          <Input 
            value={newSubtask} 
            onChange={(e) => setNewSubtask(e.target.value)} 
            placeholder="Add a step..."
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSubtask())}
            className="flex-1 !mb-0"
          />
          <Button type="button" variant="secondary" onClick={addSubtask}>
            <Plus size={18} /> Add
          </Button>
        </div>
        
        {formData.subtasks.length > 0 && (
          <ul className="space-y-2 max-h-32 overflow-y-auto">
            {formData.subtasks.map((st, i) => (
              <li key={i} className="flex items-center justify-between p-2 bg-bg-tertiary rounded border border-border text-sm">
                <span>{st.title}</span>
                <button type="button" className="text-danger hover:text-red-500" onClick={() => removeSubtask(i)}>
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={mutation.isPending}>
          {isEditing ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
};
