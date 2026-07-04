import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Tag, LogOut, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Categories', path: '/categories', icon: Tag },
  ];

  return (
    <>
      <div className={`mobile-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}></div>
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <CheckSquare className="text-accent-primary" size={28} />
          BRo Task
          {isOpen && (
            <Button variant="ghost" size="icon" className="ml-auto md:hidden" onClick={onClose}>
              <X size={20} />
            </Button>
          )}
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="w-8 h-8 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold shadow-lg shadow-accent-glow">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate w-32">{user?.name}</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} className="text-text-secondary hover:text-danger">
            <LogOut size={18} />
          </Button>
        </div>
      </aside>
    </>
  );
};
