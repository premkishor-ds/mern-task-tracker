import { useEffect, useState } from 'react';

const PRIORITY_COLORS = {
  high: '#dc2626',
  medium: '#d97706',
  low: '#16a34a',
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('general');
  const [dueDate, setDueDate] = useState('');
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState('');

  async function loadTasks() {
    const params = new URLSearchParams();
    if (filterPriority !== 'all') params.set('priority', filterPriority);
    if (filterStatus === 'active') params.set('completed', 'false');
    if (filterStatus === 'completed') params.set('completed', 'true');
    if (search.trim()) params.set('search', search.trim());

    try {
      const res = await fetch(`/api/tasks?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) setTasks(data);
    } catch {
      setError('Failed to load tasks');
    }
  }

  useEffect(() => {
    loadTasks();
  }, [filterPriority, filterStatus, search]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          priority,
          category: category.trim() || 'general',
          dueDate: dueDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add task');
      setTasks([data, ...tasks]);
      setTitle('');
      setPriority('medium');
      setCategory('general');
      setDueDate('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(task) {
    const res = await fetch(`/api/tasks/${task._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks(tasks.map((t) => (t._id === updated._id ? updated : t)));
    }
  }

  async function handleDelete(id) {
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setTasks(tasks.filter((t) => t._id !== id));
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: '2rem auto', fontFamily: 'system-ui, sans-serif', padding: '0 1rem' }}>
      <h1>MERN Task Tracker</h1>

      <form onSubmit={handleAdd} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task..."
          style={{ flex: '2 1 200px', padding: 8 }}
        />
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          style={{ flex: '1 1 100px', padding: 8 }}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: 8 }}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} style={{ padding: 8 }} />
        <button type="submit" style={{ padding: '8px 16px' }}>
          Add
        </button>
      </form>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          style={{ flex: 1, minWidth: 160, padding: 6 }}
        />
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} style={{ padding: 6 }}>
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: 6 }}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map((task) => {
          const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();
          return (
            <li
              key={task._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid #eee',
                gap: 8,
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1 }}>
                <input type="checkbox" checked={task.completed} onChange={() => handleToggle(task)} />
                <span style={{ textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</span>
                <span
                  style={{
                    fontSize: 12,
                    padding: '2px 6px',
                    borderRadius: 4,
                    color: '#fff',
                    backgroundColor: PRIORITY_COLORS[task.priority || 'medium'],
                  }}
                >
                  {task.priority || 'medium'}
                </span>
                {task.category && (
                  <small style={{ color: '#555', background: '#f3f4f6', padding: '2px 6px', borderRadius: 4 }}>
                    {task.category}
                  </small>
                )}
                {task.dueDate && (
                  <small style={{ color: isOverdue ? '#dc2626' : '#666' }}>
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </small>
                )}
              </label>
              <button onClick={() => handleDelete(task._id)}>Delete</button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
