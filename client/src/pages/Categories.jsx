import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, Tag } from 'lucide-react';
import { getCategories, createCategory, deleteCategory } from '../api/categories';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

const PRESET_COLORS = [
  '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
  '#EC4899', '#6366F1', '#14B8A6', '#F97316', '#8B5CF6'
];

export const Categories = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories
  });

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries(['categories']);
      toast.success('Category created');
      setIsModalOpen(false);
      setName('');
      setColor(PRESET_COLORS[0]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Error creating category')
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries(['categories']);
      queryClient.invalidateQueries(['tasks']); // tasks might have this category
      toast.success('Category deleted');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    createMutation.mutate({ name, color });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this category? Tasks using it will keep their data but lose the category tag.')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center mt-20"><div className="spinner border-4 border-t-accent-primary border-border rounded-full w-12 h-12 animate-spin"></div></div>;
  }

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-6">
        <p className="text-text-secondary">Organize your tasks with color-coded categories.</p>
        <Button onClick={() => setIsModalOpen(true)} className="shadow-lg shadow-accent-glow">
          <Plus size={20} className="mr-2" /> New Category
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-text-secondary border border-dashed border-border rounded-2xl">
          <Tag size={48} className="mb-4 opacity-50" />
          <p>No categories yet. Create one to organize your tasks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((category) => (
            <div key={category._id} className="bg-bg-secondary border border-border p-5 rounded-xl shadow-sm flex items-center justify-between group hover:border-accent-primary transition-colors">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md"
                  style={{ backgroundColor: category.color }}
                >
                  {category.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-text-primary">{category.name}</span>
              </div>
              
              <Button 
                variant="ghost" 
                size="icon" 
                className="opacity-0 group-hover:opacity-100 text-danger hover:bg-danger-bg transition-opacity"
                onClick={() => handleDelete(category._id)}
              >
                <Trash2 size={18} />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Category">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Category Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            autoFocus
            placeholder="e.g. Work, Personal"
          />
          
          <div>
            <label className="input-label mb-2 block">Color</label>
            <div className="flex flex-wrap gap-3">
              {PRESET_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'scale-125 ring-2 ring-offset-2 ring-offset-bg-secondary ring-text-primary' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={createMutation.isPending}>Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
