import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as PieTooltip } from 'recharts';
import { CheckCircle2, Clock, Calendar, ListTodo, AlertCircle, Tag } from 'lucide-react';
import { getTaskStats } from '../api/tasks';
import { StatsCard } from '../components/dashboard/StatsCard';
import { ProgressChart } from '../components/dashboard/ProgressChart';

export const Dashboard = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getTaskStats,
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="spinner border-4 border-t-accent-primary border-border rounded-full w-12 h-12 animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-danger p-4 bg-danger-bg rounded-lg">Failed to load dashboard stats.</div>;
  }

  // Ensure default values if backend stats are empty
  const s = stats || {
    total: 0, completed: 0, todo: 0, inProgress: 0, overdue: 0, completedToday: 0,
    weeklyData: [], categoryBreakdown: []
  };

  const defaultWeeklyData = [
    { day: 'Mon', completed: 0 }, { day: 'Tue', completed: 0 }, { day: 'Wed', completed: 0 },
    { day: 'Thu', completed: 0 }, { day: 'Fri', completed: 0 }, { day: 'Sat', completed: 0 }, { day: 'Sun', completed: 0 }
  ];

  const chartData = s.weeklyData?.length ? s.weeklyData : defaultWeeklyData;

  return (
    <div className="space-y-6 fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="Total Tasks" value={s.total} icon={ListTodo} colorClass="bg-accent-primary" />
        <StatsCard title="Completed Today" value={s.completedToday} icon={CheckCircle2} colorClass="bg-success" />
        <StatsCard title="In Progress" value={s.inProgress} icon={Clock} colorClass="bg-warning" />
        <StatsCard title="Overdue" value={s.overdue} icon={AlertCircle} colorClass="bg-danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProgressChart data={chartData} />
        </div>
        
        <div className="bg-bg-secondary border border-border p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-semibold text-text-primary mb-6">Categories</h3>
          {s.categoryBreakdown?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={s.categoryBreakdown}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="categoryName"
                  >
                    {s.categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.categoryColor || '#8B5CF6'} />
                    ))}
                  </Pie>
                  <PieTooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {s.categoryBreakdown.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-text-secondary">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.categoryColor || '#8B5CF6' }}></div>
                    {c.categoryName} ({c.count})
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-text-secondary opacity-50">
              <Tag size={48} className="mb-2" />
              <p>No categories yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
