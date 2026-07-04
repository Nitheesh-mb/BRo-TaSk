import React from 'react';
import { Menu, Search } from 'lucide-react';
import { Button } from '../ui/Button';

export const Header = ({ onMenuClick, title = '' }) => {
  return (
    <header className="app-header">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
          <Menu size={24} />
        </Button>
        <h1 className="page-title">{title}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
          <input 
            type="text" 
            placeholder="Search tasks..." 
            className="input-control pl-10 h-10 w-64 bg-bg-secondary"
          />
        </div>
      </div>
    </header>
  );
};
