import React from 'react';

export const StatsCard = ({ title, value, icon: Icon, colorClass }) => {
  return (
    <div className="bg-bg-secondary border border-border p-6 rounded-2xl shadow-lg relative overflow-hidden group">
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${colorClass}`}></div>
      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-text-secondary text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-bold text-text-primary mt-1">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-bg-tertiary shadow-md ${colorClass} bg-opacity-20`}>
          <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
        </div>
      </div>
    </div>
  );
};
