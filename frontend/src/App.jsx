import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, LayoutDashboard, ListTodo, CheckCircle2, Clock3, Trash2, Pencil, X, CalendarDays, UserRound, Flag } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';
const blank = { title: '', description: '', assignee: '', priority: 'MEDIUM', status: 'TODO', dueDate: '' };
const labels = { TODO: 'To do', IN_PROGRESS: 'In progress', DONE: 'Done' };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams();
      if (filter !== 'ALL') params.set('status', filter);
      if (query.trim()) params.set('q', query.trim());
      const res = await fetch(`${API}/tasks?${params}`);
      if (!res.ok) throw new Error('Could not load tasks. Check that the backend is running.');
      setTasks(await res.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { const timer = setTimeout(load, 180); return () => clearTimeout(timer); }, [filter, query]);

  const counts = useMemo(() => ({
    total: tasks.length,
    active: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    done: tasks.filter(t => t.status === 'DONE').length,
    todo: tasks.filter(t => t.status === 'TODO').length
  }), [tasks]);

  function openCreate() { setEditing(null); setForm(blank); setModal(true); }
  function openEdit(task) { setEditing(task.id); setForm({ ...blank, ...task, dueDate: task.dueDate || '' }); setModal(true); }
  async function save(e) {
    e.preventDefault(); setError('');
    try {
      const res = await fetch(editing ? `${API}/tasks/${editing}` : `${API}/tasks`, {
        method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, dueDate: form.dueDate || null })
      });
      if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.message || 'Unable to save task.'); }
      setModal(false); await load();
    } catch (e) { setError(e.message); }
  }
  async function changeStatus(task, status) {
    const res = await fetch(`${API}/tasks/${task.id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    if (!res.ok) setError('Could not update status.'); else load();
  }
  async function remove(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    const res = await fetch(`${API}/tasks/${task.id}`, { method: 'DELETE' });
    if (!res.ok) setError('Could not delete task.'); else load();
  }
  const overdue = t => t.dueDate && t.status !== 'DONE' && new Date(t.dueDate + 'T23:59:59') < new Date();

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">P</span><span>projectflow</span></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="nav active"><LayoutDashboard size={18}/> Overview</button>
      <button className="nav" onClick={() => setFilter('ALL')}><ListTodo size={18}/> All tasks</button>
      <div className="sidebar-bottom"><div className="avatar">PS</div><div><b>My workspace</b><small>Personal project space</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">WORKSPACE / OVERVIEW</span><h1>Good work starts with a plan.</h1><p>Keep your projects moving, one task at a time.</p></div><button className="primary" onClick={openCreate}><Plus size={18}/> New task</button></header>
      {error && <div className="error">{error}</div>}
      <section className="stats">
        <Stat icon={<ListTodo/>} label="Total tasks" value={counts.total} tone="blue"/>
        <Stat icon={<Clock3/>} label="In progress" value={counts.active} tone="orange"/>
        <Stat icon={<CheckCircle2/>} label="Completed" value={counts.done} tone="green"/>
        <Stat icon={<Flag/>} label="To do" value={counts.todo} tone="purple"/>
      </section>
      <section className="tasks-panel">
        <div className="panel-head"><div><h2>Tasks</h2><p>Your work, all in one place.</p></div><div className="toolbar"><div className="search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks..."/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option value="ALL">All statuses</option><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option></select></div></div>
        {loading ? <div className="empty">Loading tasks…</div> : tasks.length === 0 ? <div className="empty"><div className="empty-icon"><ListTodo/></div><b>No tasks found</b><span>Create a task or adjust your search.</span><button className="primary small" onClick={openCreate}><Plus size={16}/> Add your first task</button></div> :
          <div className="task-list">{tasks.map(task => <article className="task-row" key={task.id}>
            <button className={`check ${task.status === 'DONE' ? 'checked' : ''}`} title="Mark complete" onClick={() => changeStatus(task, task.status === 'DONE' ? 'TODO' : 'DONE')}>{task.status === 'DONE' && <CheckCircle2 size={17}/>}</button>
            <div className="task-info"><b className={task.status === 'DONE' ? 'strike' : ''}>{task.title}</b><p>{task.description || 'No description added.'}</p><div className="meta">{task.assignee && <span><UserRound size={13}/>{task.assignee}</span>}{task.dueDate && <span className={overdue(task) ? 'late' : ''}><CalendarDays size={13}/>{task.dueDate}{overdue(task) ? ' · overdue' : ''}</span>}</div></div>
            <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority.toLowerCase()}</span>
            <select className="status-select" value={task.status} onChange={e => changeStatus(task, e.target.value)}>{Object.entries(labels).map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select>
            <button className="icon-btn" title="Edit task" onClick={() => openEdit(task)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete task" onClick={() => remove(task)}><Trash2 size={16}/></button>
          </article>)}</div>}
      </section>
      <footer>ProjectFlow <span>·</span> A simple space to make progress.</footer>
    </main>
    {modal && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><form className="modal" onSubmit={save}>
      <div className="modal-head"><div><span className="eyebrow">{editing ? 'UPDATE WORK ITEM' : 'NEW WORK ITEM'}</span><h2>{editing ? 'Edit task' : 'Create a task'}</h2></div><button type="button" className="icon-btn" onClick={() => setModal(false)}><X/></button></div>
      <label>Task title<input required maxLength="120" autoFocus value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="e.g. Design the landing page"/></label>
      <label>Description<textarea rows="3" maxLength="2000" value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="What needs to get done?"/></label>
      <div className="form-grid"><label>Assignee<input maxLength="100" value={form.assignee} onChange={e => setForm({...form,assignee:e.target.value})} placeholder="Name"/></label><label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({...form,dueDate:e.target.value})}/></label><label>Priority<select value={form.priority} onChange={e => setForm({...form,priority:e.target.value})}><option>LOW</option><option>MEDIUM</option><option>HIGH</option></select></label><label>Status<select value={form.status} onChange={e => setForm({...form,status:e.target.value})}><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option></select></label></div>
      <div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>Cancel</button><button className="primary">{editing ? 'Save changes' : 'Create task'}</button></div>
    </form></div>}
  </div>;
}
function Stat({icon,label,value,tone}) { return <div className="stat"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>; }
