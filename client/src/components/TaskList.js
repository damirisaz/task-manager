import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';

const TaskList = () => {
  const { tasks, loading, filters, updateFilters, deleteTask } = useTasks();
  const [showFilters, setShowFilters] = useState(false);

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить эту задачу?')) {
      try {
        await deleteTask(id);
        toast.success('Задача удалена');
      } catch (error) {
        toast.error('Ошибка удаления задачи');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Завершено': return 'bg-green-100 text-green-800';
      case 'В работе': return 'bg-blue-100 text-blue-800';
      case 'К выполнению': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Высокий': return 'bg-red-100 text-red-800';
      case 'Средний': return 'bg-yellow-100 text-yellow-800';
      case 'Низкий': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'Завершено') return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-6">
      <div className="section-header">
        <h1 className="section-title">Задачи</h1>
        <div className="toolbar">
          <button onClick={() => setShowFilters(!showFilters)} className="icon-btn">
            {showFilters ? 'Скрыть фильтры' : 'Показать фильтры'}
          </button>
          <Link to="/tasks/new" className="btn btn-primary px-3 py-2">Создать задачу</Link>
        </div>
      </div>

      {/* Фильтры */}
      {showFilters && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Фильтры и поиск</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="form-group">
              <label className="form-label">Поиск</label>
              <input
                type="text"
                className="form-input"
                placeholder="Поиск по названию..."
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value })}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Статус</label>
              <select
                className="form-input"
                value={filters.status}
                onChange={(e) => updateFilters({ status: e.target.value })}
              >
                <option value="">Все статусы</option>
                <option value="К выполнению">К выполнению</option>
                <option value="В работе">В работе</option>
                <option value="Завершено">Завершено</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Приоритет</label>
              <select
                className="form-input"
                value={filters.priority}
                onChange={(e) => updateFilters({ priority: e.target.value })}
              >
                <option value="">Все приоритеты</option>
                <option value="Высокий">Высокий</option>
                <option value="Средний">Средний</option>
                <option value="Низкий">Низкий</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Сортировка</label>
              <select
                className="form-input"
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split('-');
                  updateFilters({ sortBy, sortOrder });
                }}
              >
                <option value="createdAt-desc">Новые сначала</option>
                <option value="createdAt-asc">Старые сначала</option>
                <option value="dueDate-asc">По сроку (ближайшие)</option>
                <option value="dueDate-desc">По сроку (дальние)</option>
                <option value="title-asc">По названию (А-Я)</option>
                <option value="title-desc">По названию (Я-А)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Список задач */}
      {loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="loading"></div>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-8">
          <p className="muted mb-4">Нет задач</p>
          <Link to="/tasks/new" className="btn btn-primary">Создать первую задачу</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {tasks.map(task => (
            <div key={task._id} className="card">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                <div className="toolbar">
                  <Link to={`/tasks/${task._id}/edit`} className="link-btn">Редактировать</Link>
                  <button onClick={() => handleDelete(task._id)} className="icon-btn icon-btn--danger" title="Удалить задачу">
                    Удалить
                  </button>
                </div>
              </div>
              
              {task.description && (
                <p className="text-gray-600 mb-4">{task.description}</p>
              )}
              
              <div className="flex flex-wrap gap-3 mb-4">
                <span className={`pill ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
                <span className={`pill ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
              </div>
              
              <div className="flex justify-between items-center text-sm text-gray-500 mt-2">
                <span>
                  Создано: {format(new Date(task.createdAt), 'dd.MM.yyyy', { locale: ru })}
                </span>
                {task.dueDate && (
                  <span className={isOverdue(task.dueDate, task.status) ? 'text-red-500 font-medium' : ''}>
                    Срок: {format(new Date(task.dueDate), 'dd.MM.yyyy', { locale: ru })}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;
