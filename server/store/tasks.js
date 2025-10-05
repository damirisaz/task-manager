const { JsonStore } = require('./jsonStore');

const tasksStore = new JsonStore('tasks.json');

function createTask({ title, description, status, priority, dueDate, user }) {
  return tasksStore.insert({ title, description: description || '', status, priority, dueDate, user });
}

function findByIdForUser(id, userId) {
  const task = tasksStore.findById(id);
  if (!task || task.user !== userId) return null;
  return task;
}

function updateTask(id, userId, updates) {
  const current = findByIdForUser(id, userId);
  if (!current) return null;
  return tasksStore.update(id, updates);
}

function deleteTask(id, userId) {
  const current = findByIdForUser(id, userId);
  if (!current) return null;
  return tasksStore.delete(id);
}

function listTasksForUser(userId, { status, priority, search, sortBy = 'createdAt', sortOrder = 'desc' }) {
  let results = tasksStore.query(t => t.user === userId);

  if (status) results = results.filter(t => t.status === status);
  if (priority) results = results.filter(t => t.priority === priority);
  if (search) {
    const q = String(search).toLowerCase();
    results = results.filter(t => (t.title || '').toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q));
  }

  results.sort((a, b) => {
    const dir = sortOrder === 'desc' ? -1 : 1;
    const av = a[sortBy];
    const bv = b[sortBy];
    if (av === bv) return 0;
    return av > bv ? dir : -dir;
  });

  return results;
}

function countTasksForUser(userId, predicate = () => true) {
  return tasksStore.query(t => t.user === userId).filter(predicate).length;
}

function aggregateDaily(userId, startDate, endDate) {
  const created = tasksStore
    .query(t => t.user === userId)
    .filter(t => new Date(t.createdAt) >= startDate && new Date(t.createdAt) <= endDate);

  const map = new Map();
  for (const t of created) {
    const d = new Date(t.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const entry = map.get(key) || { _id: key, created: 0, completed: 0 };
    entry.created += 1;
    if (t.status === 'Завершено') entry.completed += 1;
    map.set(key, entry);
  }
  return Array.from(map.values()).sort((a, b) => (a._id > b._id ? 1 : -1));
}

function priorityBreakdown(userId) {
  const items = tasksStore.query(t => t.user === userId);
  const sums = new Map();
  for (const t of items) {
    const key = t.priority || 'Средний';
    const e = sums.get(key) || { priority: key, count: 0, completed: 0, completionRate: 0 };
    e.count += 1;
    if (t.status === 'Завершено') e.completed += 1;
    sums.set(key, e);
  }
  return Array.from(sums.values()).map(e => ({ ...e, completionRate: e.count === 0 ? 0 : Math.round((e.completed / e.count) * 100) })).sort((a, b) => b.count - a.count);
}

module.exports = {
  createTask,
  findByIdForUser,
  updateTask,
  deleteTask,
  listTasksForUser,
  countTasksForUser,
  aggregateDaily,
  priorityBreakdown,
};


