import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTasks } from '../contexts/TaskContext';
import toast from 'react-hot-toast';

const TaskForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { createTask, updateTask, getTaskById } = useTasks();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'К выполнению',
    priority: 'Средний',
    dueDate: ''
  });

  useEffect(() => {
    if (id) {
      const task = getTaskById(id);
      if (task) {
        setFormData({
          title: task.title,
          description: task.description || '',
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
        });
      }
    }
  }, [id, getTaskById]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const taskData = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null
      };

      if (id) {
        await updateTask(id, taskData);
        toast.success('Задача обновлена');
      } else {
        await createTask(taskData);
        toast.success('Задача создана');
      }
      
      navigate('/tasks');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка сохранения задачи');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {id ? 'Редактировать задачу' : 'Создать задачу'}
        </h1>
        <p className="text-gray-600">
          {id ? 'Измените данные задачи' : 'Заполните форму для создания новой задачи'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <div className="space-y-6">
          <div className="form-group">
            <label htmlFor="title" className="form-label">
              Название задачи *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              placeholder="Введите название задачи"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Описание
            </label>
            <textarea
              id="description"
              name="description"
              className="form-input form-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Введите описание задачи"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="status" className="form-label">
                Статус
              </label>
              <select
                id="status"
                name="status"
                className="form-input"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="К выполнению">К выполнению</option>
                <option value="В работе">В работе</option>
                <option value="Завершено">Завершено</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="priority" className="form-label">
                Приоритет
              </label>
              <select
                id="priority"
                name="priority"
                className="form-input"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Низкий">Низкий</option>
                <option value="Средний">Средний</option>
                <option value="Высокий">Высокий</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="dueDate" className="form-label">
              Срок выполнения
            </label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              className="form-input"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <button
            type="button"
            onClick={() => navigate('/tasks')}
            className="btn btn-secondary"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? <div className="loading"></div> : (id ? 'Обновить' : 'Создать')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
