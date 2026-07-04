import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const ProgressChart = ({ data }) => {
  return (
    <div className="bg-bg-secondary border border-border p-6 rounded-2xl shadow-lg h-80">
      <h3 className="text-lg font-semibold text-text-primary mb-6">Weekly Progress</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="day" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
          <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
          <Tooltip 
            cursor={{ fill: 'var(--bg-tertiary)' }}
            contentStyle={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
          />
          <Bar dataKey="completed" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} name="Tasks Completed" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
