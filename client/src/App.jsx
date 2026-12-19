import { useEffect, useState } from 'react';

const PRIORITY_STYLES = {
  high: { bg: '#fee2e2', text: '#b91c1c', border: '#fecaca' },
  medium: { bg: '#fef3c7', text: '#b45309', border: '#fde68a' },
  low: { bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' },
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('general');
  const [dueDate, setDueDate] = useState('');
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [subtaskText, setSubtaskText] = useState('');
  const [error, setError] = useState('');

  async function loadTasks() {
    const params = new URLSearchParams();
    if (filterPriority !== 'all') params.set('priority', filterPriority);
    if (filterStatus === 'active') params.set('completed', 'false');
    if (filterStatus === 'completed') params.set('completed', 'true');
    if (search.trim()) params.set('search', search.trim());
    if (sortBy !== 'newest') params.set('sort', sortBy);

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
  }, [filterPriority, filterStatus, search, sortBy]);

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
          description: description.trim(),
          priority,
          category: category.trim() || 'general',
          dueDate: dueDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add task');
      setTasks([data, ...tasks]);
      setTitle('');
      setDescription('');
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

  async function handleSaveEdit(id) {
    if (!editTitle.trim()) return;
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle.trim() }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks(tasks.map((t) => (t._id === updated._id ? updated : t)));
      setEditingId(null);
      setEditTitle('');
    }
  }

  async function handleAddSubtask(task) {
    if (!subtaskText.trim()) return;
    const nextSubtasks = [...(task.subtasks || []), { title: subtaskText.trim(), done: false }];
    const res = await fetch(`/api/tasks/${task._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subtasks: nextSubtasks }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTasks(tasks.map((t) => (t._id === updated._id ? updated : t)));
      setSubtaskText('');
    }
  }

  async function handleToggleSubtask(task, idx) {
    const nextSubtasks = (task.subtasks || []).map((s, i) => (i === idx ? { ...s, done: !s.done } : s));
    const res = await fetch(`/api/tasks/${task._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subtasks: nextSubtasks }),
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

  async function handleClearCompleted() {
    const res = await fetch('/api/tasks/completed', { method: 'DELETE' });
    if (res.ok) {
      setTasks(tasks.filter((t) => !t.completed));
    }
  }

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;
  const highCount = tasks.filter((t) => t.priority === 'high' && !t.completed).length;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem 1rem', fontFamily: 'Inter, system-ui, sans-serif', color: '#0f172a' }}>
      <main style={{ maxWidth: 860, margin: '0 auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.875rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              MERN Task Tracker
            </h1>
            <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.95rem' }}>
              Organize tasks with priorities, categories, due dates, and subtasks
            </p>
          </div>
          {completedCount > 0 && (
            <button
              onClick={handleClearCompleted}
              style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}
            >
              Clear Completed ({completedCount})
            </button>
          )}
        </header>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Tasks', value: totalCount, color: '#3b82f6' },
            { label: 'Active', value: activeCount, color: '#f59e0b' },
            { label: 'Completed', value: completedCount, color: '#10b981' },
            { label: 'High Priority', value: highCount, color: '#ef4444' },
          ].map((stat) => (
            <div key={stat.label} style={{ background: '#fff', padding: '1rem', borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>{stat.label}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: stat.color, marginTop: 4 }}>{stat.value}</div>
            </div>
          ))}
        </section>

        <section style={{ background: '#fff', padding: '1.25rem', borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                style={{ flex: '2 1 220px', padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
              />
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category"
                style={{ flex: '1 1 110px', padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
              />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.95rem' }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{ padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
              />
              <button
                type="submit"
                style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}
              >
                Add Task
              </button>
            </div>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description or notes..."
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.9rem' }}
            />
          </form>
        </section>

        <section style={{ display: 'flex', gap: 10, marginBottom: '1rem', flexWrap: 'wrap' }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            style={{ flex: 1, minWidth: 180, padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
          />
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
          >
            <option value="newest">Sort: Newest</option>
            <option value="priority">Sort: Priority</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>
        </section>

        {error && (
          <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 14px', borderRadius: 8, border: '1px solid #fecaca', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {tasks.length === 0 ? (
            <div style={{ background: '#fff', padding: '2.5rem', textAlign: 'center', borderRadius: 12, border: '1px dashed #cbd5e1', color: '#64748b' }}>
              No tasks found. Add one above or adjust your filters.
            </div>
          ) : (
            tasks.map((task) => {
              const pStyle = PRIORITY_STYLES[task.priority || 'medium'];
              const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();
              const isEditing = editingId === task._id;
              const isExpanded = expandedId === task._id;
              const subtasks = task.subtasks || [];
              const doneSubtasks = subtasks.filter((s) => s.done).length;

              return (
                <div
                  key={task._id}
                  style={{
                    background: '#fff',
                    padding: '12px 16px',
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    opacity: task.completed ? 0.75 : 1,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, flexWrap: 'wrap' }}>
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleToggle(task)}
                        style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#2563eb' }}
                      />
                      {isEditing ? (
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(task._id)}
                          style={{ flex: 1, minWidth: 160, padding: '6px 10px', borderRadius: 6, border: '1px solid #94a3b8' }}
                          autoFocus
                        />
                      ) : (
                        <span style={{ fontWeight: 500, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? '#64748b' : '#0f172a' }}>
                          {task.title}
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: pStyle.bg,
                          color: pStyle.text,
                          border: `1px solid ${pStyle.border}`,
                          textTransform: 'capitalize',
                        }}
                      >
                        {task.priority || 'medium'}
                      </span>
                      {task.category && (
                        <span style={{ fontSize: 12, color: '#475569', background: '#f1f5f9', padding: '2px 8px', borderRadius: 999 }}>
                          {task.category}
                        </span>
                      )}
                      {subtasks.length > 0 && (
                        <span style={{ fontSize: 12, color: '#2563eb', background: '#eff6ff', padding: '2px 8px', borderRadius: 999 }}>
                          {doneSubtasks}/{subtasks.length} subtasks
                        </span>
                      )}
                      {task.dueDate && (
                        <span style={{ fontSize: 12, color: isOverdue ? '#dc2626' : '#64748b', fontWeight: isOverdue ? 600 : 400 }}>
                          Due {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : task._id)}
                        style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: 12 }}
                      >
                        {isExpanded ? 'Hide' : 'Subtasks'}
                      </button>
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(task._id)}
                            style={{ padding: '6px 10px', borderRadius: 6, border: 'none', background: '#10b981', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: 12 }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(task._id);
                            setEditTitle(task.title);
                          }}
                          style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: 12 }}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(task._id)}
                        style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {task.description && (
                    <p style={{ margin: '6px 0 0 28px', fontSize: '0.85rem', color: '#64748b' }}>{task.description}</p>
                  )}

                  {isExpanded && (
                    <div style={{ margin: '10px 0 0 28px', paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
                      {subtasks.map((sub, idx) => (
                        <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: '0.88rem', cursor: 'pointer' }}>
                          <input type="checkbox" checked={sub.done} onChange={() => handleToggleSubtask(task, idx)} />
                          <span style={{ textDecoration: sub.done ? 'line-through' : 'none', color: sub.done ? '#94a3b8' : '#334155' }}>
                            {sub.title}
                          </span>
                        </label>
                      ))}
                      <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                        <input
                          value={subtaskText}
                          onChange={(e) => setSubtaskText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask(task)}
                          placeholder="Add a subtask..."
                          style={{ flex: 1, padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                        />
                        <button
                          onClick={() => handleAddSubtask(task)}
                          style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#2563eb', color: '#fff', fontSize: 12, cursor: 'pointer' }}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
