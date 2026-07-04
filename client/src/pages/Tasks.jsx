import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Search, Filter, CheckSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getTasks, updateTask, deleteTask, reorderTask } from '../api/tasks';
import { getCategories } from '../api/categories';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskForm } from '../components/tasks/TaskForm';

export const Tasks = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', { status: statusFilter, priority: priorityFilter, categoryId: categoryFilter, search }],
    queryFn: () => getTasks({ status: statusFilter, priority: priorityFilter, categoryId: categoryFilter, search })
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories
  });

  const updateMutation = useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      queryClient.invalidateQueries(['dashboard-stats']);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      queryClient.invalidateQueries(['dashboard-stats']);
      toast.success('Task deleted');
    }
  });

  const reorderMutation = useMutation({
    mutationFn: reorderTask,
    onSuccess: () => queryClient.invalidateQueries(['tasks'])
  });

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    
    const sourceIndex = result.source.index;
    const destinationIndex = result.destination.index;
    
    if (sourceIndex === destinationIndex) return;

    // Optimistic UI update
    const reorderedTasks = Array.from(tasks);
    const [movedTask] = reorderedTasks.splice(sourceIndex, 1);
    reorderedTasks.splice(destinationIndex, 0, movedTask);
    
    queryClient.setQueryData(
      ['tasks', { status: statusFilter, priority: priorityFilter, categoryId: categoryFilter, search }], 
      reorderedTasks
    );

    // Backend update
    // We send the new index order
    reorderMutation.mutate({ id: movedTask._id, order: destinationIndex });
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleStatusChange = (id, newStatus) => {
    updateMutation.mutate({ id, status: newStatus });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="h-full flex flex-col fade-in">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <Input 
            type="select" 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            className="!mb-0 min-w-[120px]"
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </Input>
          
          <Input 
            type="select" 
            value={priorityFilter} 
            onChange={e => setPriorityFilter(e.target.value)}
            className="!mb-0 min-w-[120px]"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Input>

          <Input 
            type="select" 
            value={categoryFilter} 
            onChange={e => setCategoryFilter(e.target.value)}
            className="!mb-0 min-w-[120px]"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </Input>
        </div>

        <Button onClick={openCreateModal} className="w-full md:w-auto shadow-lg shadow-accent-glow">
          <Plus size={20} className="mr-2" /> New Task
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center mt-20">
            <div className="spinner border-4 border-t-accent-primary border-border rounded-full w-12 h-12 animate-spin"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-text-secondary">
            <CheckSquare size={48} className="mb-4 opacity-50" />
            <p>No tasks found. Create one to get started!</p>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="task-list">
              {(provided) => (
                <div 
                  {...provided.droppableProps} 
                  ref={provided.innerRef}
                  className="space-y-3"
                >
                  {tasks.map((task, index) => (
                    <Draggable key={task._id} draggableId={task._id} index={index}>
                      {(provided) => (
                        <TaskCard 
                          task={task} 
                          provided={provided}
                          onEdit={openEditModal}
                          onDelete={handleDelete}
                          onStatusChange={handleStatusChange}
                        />
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? "Edit Task" : "Create Task"}
      >
        <TaskForm task={editingTask} onClose={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};
