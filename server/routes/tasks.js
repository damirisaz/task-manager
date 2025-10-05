const express = require('express');
const { body, validationResult } = require('express-validator');
const tasks = require('../store/tasks');
const auth = require('../middleware/auth');

const router = express.Router();

// Получение всех задач пользователя
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const items = tasks.listTasksForUser(String(req.user._id), { status, priority, search, sortBy, sortOrder });
    res.json(items);
  } catch (error) {
    console.error('Ошибка получения задач:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение задачи по ID
router.get('/:id', auth, async (req, res) => {
  try {
    const task = tasks.findByIdForUser(req.params.id, String(req.user._id));
    
    if (!task) {
      return res.status(404).json({ message: 'Задача не найдена' });
    }
    
    res.json(task);
  } catch (error) {
    console.error('Ошибка получения задачи:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Создание новой задачи
router.post('/', auth, [
  body('title').trim().isLength({ min: 1 }).withMessage('Название задачи обязательно'),
  body('status').optional().isIn(['К выполнению', 'В работе', 'Завершено']),
  body('priority').optional().isIn(['Низкий', 'Средний', 'Высокий']),
  body('dueDate').optional().isISO8601().withMessage('Некорректная дата')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, status, priority, dueDate } = req.body;
    
    const task = tasks.createTask({
      title,
      description,
      status: status || 'К выполнению',
      priority: priority || 'Средний',
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      user: String(req.user._id)
    });

    res.status(201).json(task);
  } catch (error) {
    console.error('Ошибка создания задачи:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновление задачи
router.put('/:id', auth, [
  body('title').optional().trim().isLength({ min: 1 }),
  body('status').optional().isIn(['К выполнению', 'В работе', 'Завершено']),
  body('priority').optional().isIn(['Низкий', 'Средний', 'Высокий']),
  body('dueDate').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, status, priority, dueDate } = req.body;
    
    const updated = tasks.updateTask(
      req.params.id,
      String(req.user._id),
      {
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(priority !== undefined ? { priority } : {}),
        ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate).toISOString() : null } : {}),
      }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Задача не найдена' });
    }

    res.json(updated);
  } catch (error) {
    console.error('Ошибка обновления задачи:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Удаление задачи
router.delete('/:id', auth, async (req, res) => {
  try {
    const deleted = tasks.deleteTask(req.params.id, String(req.user._id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Задача не найдена' });
    }
    
    res.json({ message: 'Задача удалена' });
  } catch (error) {
    console.error('Ошибка удаления задачи:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;
