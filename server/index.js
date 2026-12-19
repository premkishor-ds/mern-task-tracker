import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Task from './models/Task.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/day1_mern';

app.use(cors());
app.use(express.json());

let useMemoryStore = false;
let memoryTasks = [
  {
    _id: '1',
    title: 'Complete Day 1 Explore, Plan & Implement',
    completed: true,
    priority: 'high',
    category: 'upskilling',
    dueDate: null,
    createdAt: new Date().toISOString(),
  },
  {
    _id: '2',
    title: 'Set up CLAUDE.md and docs/ai/prompts.md',
    completed: false,
    priority: 'medium',
    category: 'upskilling',
    dueDate: null,
    createdAt: new Date().toISOString(),
  },
];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', storage: useMemoryStore ? 'memory' : 'mongodb' });
});

app.get('/api/tasks', async (req, res) => {
  try {
    if (useMemoryStore) {
      let result = [...memoryTasks];
      if (req.query.priority && ['low', 'medium', 'high'].includes(req.query.priority)) {
        result = result.filter((t) => t.priority === req.query.priority);
      }
      if (req.query.completed === 'true' || req.query.completed === 'false') {
        const want = req.query.completed === 'true';
        result = result.filter((t) => t.completed === want);
      }
      if (req.query.search) {
        const q = req.query.search.toLowerCase();
        result = result.filter((t) => t.title.toLowerCase().includes(q));
      }
      if (req.query.sort === 'priority') {
        const rank = { high: 0, medium: 1, low: 2 };
        result.sort((a, b) => (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1));
      } else if (req.query.sort === 'dueDate') {
        result.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
      }
      return res.json(result);
    }

    const filter = {};
    if (req.query.priority && ['low', 'medium', 'high'].includes(req.query.priority)) {
      filter.priority = req.query.priority;
    }
    if (req.query.completed === 'true' || req.query.completed === 'false') {
      filter.completed = req.query.completed === 'true';
    }
    if (req.query.search) {
      filter.title = { $regex: req.query.search, $options: 'i' };
    }
    const sortOption =
      req.query.sort === 'dueDate'
        ? { dueDate: 1, createdAt: -1 }
        : { createdAt: -1 };
    let tasks = await Task.find(filter).sort(sortOption);
    if (req.query.sort === 'priority') {
      const rank = { high: 0, medium: 1, low: 2 };
      tasks = tasks.sort((a, b) => (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1));
    }
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    if (useMemoryStore) {
      const title = (req.body.title || '').trim();
      if (!title) return res.status(400).json({ error: 'Title is required' });
      const priority = req.body.priority || 'medium';
      if (!['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).json({ error: 'Invalid priority' });
      }
      const task = {
        _id: String(Date.now()),
        title,
        completed: false,
        priority,
        category: (req.body.category || 'general').trim() || 'general',
        dueDate: req.body.dueDate || null,
        createdAt: new Date().toISOString(),
      };
      memoryTasks.unshift(task);
      return res.status(201).json(task);
    }

    const task = await Task.create({
      title: req.body.title,
      priority: req.body.priority,
      category: req.body.category,
      dueDate: req.body.dueDate || null,
      description: req.body.description || '',
      subtasks: Array.isArray(req.body.subtasks) ? req.body.subtasks : [],
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  try {
    if (useMemoryStore) {
      const idx = memoryTasks.findIndex((t) => t._id === req.params.id);
      if (idx === -1) return res.status(404).json({ error: 'Task not found' });
      const updated = { ...memoryTasks[idx] };
      for (const key of ['title', 'completed', 'priority', 'category', 'dueDate']) {
        if (req.body[key] !== undefined) updated[key] = req.body[key];
      }
      memoryTasks[idx] = updated;
      return res.json(updated);
    }

    const updates = {};
    for (const key of ['title', 'completed', 'priority', 'category', 'dueDate', 'description', 'subtasks']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/tasks/completed', async (_req, res) => {
  try {
    if (useMemoryStore) {
      memoryTasks = memoryTasks.filter((t) => !t.completed);
      return res.json({ cleared: true });
    }
    await Task.deleteMany({ completed: true });
    res.json({ cleared: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    if (useMemoryStore) {
      const before = memoryTasks.length;
      memoryTasks = memoryTasks.filter((t) => t._id !== req.params.id);
      if (memoryTasks.length === before) return res.status(404).json({ error: 'Task not found' });
      return res.json({ deleted: true });
    }

    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ deleted: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.warn('MongoDB unavailable, using in-memory store:', err.message);
    useMemoryStore = true;
    app.listen(PORT, () => console.log(`Server running (in-memory) on http://localhost:${PORT}`));
  });
