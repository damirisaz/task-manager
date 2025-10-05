require('dotenv').config();
const express = require('express');
// MongoDB is not used; using file-backed stores instead
const cors = require('cors');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/analytics', analyticsRoutes);

// No database connection required

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});
