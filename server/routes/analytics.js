const express = require('express');
const tasks = require('../store/tasks');
const auth = require('../middleware/auth');

const router = express.Router();

// Общая статистика
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = String(req.user._id);
    
    const totalTasks = tasks.countTasksForUser(userId);
    const completedTasks = tasks.countTasksForUser(userId, t => t.status === 'Завершено');
    const inProgressTasks = tasks.countTasksForUser(userId, t => t.status === 'В работе');
    const pendingTasks = tasks.countTasksForUser(userId, t => t.status === 'К выполнению');
    const now = new Date();
    const overdueTasks = tasks.countTasksForUser(userId, t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Завершено');
    const highPriorityTasks = tasks.countTasksForUser(userId, t => t.priority === 'Высокий');
    const mediumPriorityTasks = tasks.countTasksForUser(userId, t => t.priority === 'Средний');
    const lowPriorityTasks = tasks.countTasksForUser(userId, t => t.priority === 'Низкий');
    
    // Процент выполнения
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    res.json({
      totalTasks,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      overdueTasks,
      highPriorityTasks,
      mediumPriorityTasks,
      lowPriorityTasks,
      completionRate
    });
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Статистика по датам
router.get('/timeline', auth, async (req, res) => {
  try {
    const userId = String(req.user._id);
    const { period = '7d' } = req.query;
    
    let startDate;
    const endDate = new Date();
    
    switch (period) {
      case '7d':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
    
    const createdTasks = tasks.countTasksForUser(userId, t => {
      const d = new Date(t.createdAt);
      return d >= startDate && d <= endDate;
    });
    const completedTasks = tasks.countTasksForUser(userId, t => t.status === 'Завершено' && new Date(t.updatedAt) >= startDate && new Date(t.updatedAt) <= endDate);
    const dailyStats = tasks.aggregateDaily(userId, startDate, endDate);
    
    res.json({
      period,
      startDate,
      endDate,
      createdTasks,
      completedTasks,
      dailyStats
    });
  } catch (error) {
    console.error('Ошибка получения временной статистики:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Топ задач по приоритету
router.get('/priority-breakdown', auth, async (req, res) => {
  try {
    const userId = String(req.user._id);
    const breakdown = tasks.priorityBreakdown(userId);
    res.json(breakdown);
  } catch (error) {
    console.error('Ошибка получения статистики по приоритетам:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;
