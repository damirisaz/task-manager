import React, { useState, useEffect } from 'react';
import { analyticsService } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [priorityBreakdown, setPriorityBreakdown] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7d');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [statsData, timelineData, priorityData] = await Promise.all([
          analyticsService.getStats(),
          analyticsService.getTimeline(period),
          analyticsService.getPriorityBreakdown()
        ]);
        
        setStats(statsData);
        setTimeline(timelineData);
        setPriorityBreakdown(priorityData);
      } catch (error) {
        console.error('Ошибка загрузки аналитики:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [period]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  const formatTimelineData = (timeline) => {
    if (!timeline?.dailyStats) return [];
    
    return timeline.dailyStats.map(day => ({
      date: `${day._id.day}.${day._id.month}`,
      created: day.created,
      completed: day.completed
    }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="loading"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Аналитика</h1>
      </div>
      <div className="mb-8">
        <label className="form-label">Период</label>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="form-input w-auto">
          <option value="7d">Последние 7 дней</option>
          <option value="30d">Последние 30 дней</option>
          <option value="90d">Последние 90 дней</option>
        </select>
      </div>

      {/* Общая статистика */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="card stat-card">
            <div className="stat-icon bg-blue-100">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            <div>
              <p className="stat-label">Всего задач</p>
              <p className="stat-value">{stats.totalTasks}</p>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon bg-green-100">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            <div>
              <p className="stat-label">Завершено</p>
              <p className="stat-value">{stats.completedTasks}</p>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon bg-yellow-100">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            <div>
              <p className="stat-label">В работе</p>
              <p className="stat-value">{stats.inProgressTasks}</p>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon bg-red-100">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            <div>
              <p className="stat-label">Просрочено</p>
              <p className="stat-value">{stats.overdueTasks}</p>
            </div>
          </div>
        </div>
      )}

      {/* График активности */}
      {timeline && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-4">Активность по дням</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={formatTimelineData(timeline)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="created" fill="#3b82f6" name="Создано" />
                <Bar dataKey="completed" fill="#10b981" name="Завершено" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Распределение по приоритетам */}
      {priorityBreakdown && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Распределение по приоритетам</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ priority, count }) => `${priority}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {priorityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Детали по приоритетам</h3>
            <div className="space-y-4">
              {priorityBreakdown.map((item, index) => (
                <div key={item.priority} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <span className="font-medium">{item.priority}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{item.count} задач</div>
                    <div className="text-sm text-gray-500">
                      {Math.round(item.completionRate)}% завершено
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Прогресс выполнения */}
      {stats && (
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-4">Общий прогресс</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Процент выполнения</span>
                <span>{stats.completionRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${stats.completionRate}%` }}
                ></div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.completedTasks}</div>
                <div className="text-sm text-gray-600">Завершено</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">{stats.inProgressTasks}</div>
                <div className="text-sm text-gray-600">В работе</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">{stats.pendingTasks}</div>
                <div className="text-sm text-gray-600">К выполнению</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
