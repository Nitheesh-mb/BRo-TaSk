import React from 'react';
import { format, isPast, isToday } from 'date-fns';
import { Calendar, MoreVertical, Edit2, Trash2, CheckCircle, Circle } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const TaskCard = ({ task, onEdit, onDelete, onStatusChange, provided }) => {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate)) && task.status !== 'completed';
  
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'secondary';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      default: return 'secondary';
    }
  };

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(st => st.completed).length || 0;
  const progressPercent = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <div 
      className="bg-bg-secondary border border-border p-4 rounded-xl shadow-sm hover:shadow-md hover:border-accent-primary transition-all group cursor-grab active:cursor-grabbing"
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <button 
            className={`text-${task.status === 'completed' ? 'success' : 'text-tertiary'} hover:text-accent-primary transition-colors`}
            onClick={() => onStatusChange(task._id, task.status === 'completed' ? 'todo' : 'completed')}
          >
            {task.status === 'completed' ? <CheckCircle size={20} /> : <Circle size={20} />}
          </button>
          <h4 className={`font-semibold text-text-primary ${task.status === 'completed' ? 'line-through opacity-50' : ''}`}>
            {task.title}
          </h4>
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(task)} className="h-8 w-8">
            <Edit2 size={16} />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(task._id)} className="h-8 w-8 text-danger hover:bg-danger-bg">
            <Trash2 size={16} />
          </Button>
        </div>
      </div>

      {task.description && (
        <p className="text-text-secondary text-sm mb-4 line-clamp-2">{task.description}</p>
      )}

      {totalSubtasks > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-text-secondary mb-1">
            <span>Subtasks</span>
            <span>{completedSubtasks}/{totalSubtasks}</span>
          </div>
          <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent-primary transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border">
        {task.categoryId && (
          <div className="flex items-center gap-1.5 text-xs text-text-secondary px-2 py-1 bg-bg-tertiary rounded-md border border-border">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: task.categoryId.color || '#8B5CF6' }}></div>
            {task.categoryId.name}
          </div>
        )}
        
        <Badge variant={getPriorityColor(task.priority)}>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </Badge>
        
        {task.dueDate && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md ml-auto ${isOverdue ? 'text-danger bg-danger-bg font-medium' : 'text-text-secondary bg-bg-tertiary'}`}>
            <Calendar size={12} />
            {format(new Date(task.dueDate), 'MMM d, yyyy')}
          </div>
        )}
      </div>
    </div>
  );
};
