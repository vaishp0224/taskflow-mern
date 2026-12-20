import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { request } from './api.js';
import './styles.css';

const statuses = { pending: 'Pending', 'in-progress': 'In progress', completed: 'Completed' };
const priorities = { low: 'Low', medium: 'Medium', high: 'High' };
const empty = { title: '', description: '', status: 'pending', priority: 'medium', dueDate: '' };

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sort, setSort] = useState('newest');
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try { setTasks(await request()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!editor) return;
    function onKey(e) { if (e.key === 'Escape' && !busy) setEditor(null); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [editor, busy]);

  const counts = useMemo(() => Object.keys(statuses).reduce((acc, key) => ({ ...acc, [key]: tasks.filter(t => t.status === key).length }), {}), [tasks]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let items = tasks.filter(t => (status === 'all' || t.status === status) &&
      (priority === 'all' || t.priority === priority) &&
      (!q || (t.title + ' ' + t.description).toLowerCase().includes(q)));
    return [...items].sort((a, b) => sort === 'due' ? (a.dueDate || '9999').localeCompare(b.dueDate || '9999') :
      sort === 'priority' ? ['high', 'medium', 'low'].indexOf(a.priority) - ['high', 'medium', 'low'].indexOf(b.priority) :
      (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [tasks, query, status, priority, sort]);

  function open(task) {
    setFormError(''); setNotice('');
    setEditor(task ? { id: task._id, title: task.title, description: task.description, status: task.status, priority: task.priority, dueDate: task.dueDate || '' } : { ...empty });
  }
  function change(e) { setEditor(prev => ({ ...prev, [e.target.name]: e.target.value })); }

  async function save(e) {
    e.preventDefault(); setFormError(''); setBusy(true);
    try {
      const { id, ...body } = editor;
      const saved = await request(id ? '/' + id : '', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body) });
      setTasks(prev => id ? prev.map(t => t._id === id ? saved : t) : [saved, ...prev]);
      setNotice(id ? 'Task updated.' : 'Task created.'); setEditor(null);
    } catch (e) { setFormError(e.message); }
    finally { setBusy(false); }
  }
  async function updateStatus(task, next) {
    setBusy(true); setError(''); setNotice('');
    try {
      const saved = await request('/' + task._id, { method: 'PATCH', body: JSON.stringify({ status: next }) });
      setTasks(prev => prev.map(t => t._id === task._id ? saved : t)); setNotice('Status updated.');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function remove(task) {
    if (!window.confirm('Delete "' + task.title + '"? This cannot be undone.')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/' + task._id, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t._id !== task._id)); setNotice('Task deleted.');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  const completion = tasks.length ? Math.round(counts.completed / tasks.length * 100) : 0;
  const today = new Date();
  const localDate = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brandmark">✓</span>TaskFlow</div>
      <div className="nav-label">WORKSPACE</div>
      <button className={'nav ' + (status === 'all' ? 'active' : '')} onClick={() => setStatus('all')}>▦ <span>Overview</span></button>
      {Object.entries(statuses).map(([value,label]) => <button key={value} className={'nav ' + (status === value ? 'active' : '')} onClick={() => setStatus(value)}><span className={'dot ' + value}/><span>{label}</span><small>{counts[value]}</small></button>)}
      <div className="sidebar-bottom"><strong>Overall progress</strong><div className="progress"><span style={{width: completion+'%'}}/></div><small>{completion}% of tasks completed</small></div>
    </aside>
    <main>
      <header className="top"><div><span className="eyebrow">MY WORKSPACE</span><h1>Task overview</h1><p>Organize your work and keep track of what matters.</p></div><button className="primary" onClick={() => open()} disabled={busy}>＋ New task</button></header>
      <section className="stats" aria-label="Task statistics">
        {[['all','Total tasks',tasks.length,'▦'],['pending','Pending',counts.pending,'◷'],['in-progress','In progress',counts['in-progress'],'↗'],['completed','Completed',counts.completed,'✓']].map(([key,label,count,icon]) => <button key={key} className={'stat '+(status===key?'selected':'')} onClick={() => setStatus(key)}><span className={'stat-icon '+key}>{icon}</span><div><span>{label}</span><strong>{count}</strong></div></button>)}
      </section>
      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
      {error && <div className="error" role="alert">{error} <button onClick={load} disabled={busy || loading}>Retry</button></div>}
      <section className="list-card"><div className="list-head"><div><h2>{status === 'all' ? 'All tasks' : statuses[status]}</h2><p>{visible.length} {visible.length === 1 ? 'task' : 'tasks'}</p></div><div className="filters">
        <input aria-label="Search tasks" type="search" placeholder="Search tasks…" maxLength={120} value={query} onChange={e=>setQuery(e.target.value)}/>
        <select aria-label="Priority filter" value={priority} onChange={e=>setPriority(e.target.value)}><option value="all">All priorities</option>{Object.entries(priorities).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
        <select aria-label="Sort tasks" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="due">Due date</option><option value="priority">Priority</option></select>
      </div></div>
      {loading ? <div className="empty" role="status">Loading tasks…</div> : visible.length ? <div className="table-wrap"><table><thead><tr><th>Task</th><th>Priority</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map(t => <tr key={t._id}>
        <td className="task-name"><strong>{t.title}</strong>{t.description && <small>{t.description}</small>}</td>
        <td><span className={'pill '+t.priority}>{priorities[t.priority]}</span></td>
        <td><span className={t.dueDate && t.dueDate < localDate && t.status !== 'completed' ? 'overdue' : ''}>{t.dueDate ? new Date(t.dueDate+'T00:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}) : '—'}</span></td>
        <td><select className={'status '+t.status} aria-label={'Status of '+t.title} value={t.status} disabled={busy} onChange={e=>updateStatus(t,e.target.value)}>{Object.entries(statuses).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></td>
        <td><div className="actions"><button disabled={busy} onClick={()=>open(t)}>Edit</button><button className="delete" disabled={busy} onClick={()=>remove(t)}>Delete</button></div></td>
      </tr>)}</tbody></table></div> : <div className="empty"><div className="empty-icon">✓</div><h3>{tasks.length ? 'No matching tasks' : 'No tasks yet'}</h3><p>{tasks.length ? 'Try changing your search or filters.' : 'Create your first task to start organizing your work.'}</p>{tasks.length ? <button onClick={()=>{setStatus('all');setPriority('all');setQuery('');}}>Clear filters</button> : <button className="primary" onClick={()=>open()}>New task</button>}</div>}
      </section>
    </main>
    {editor && <div className="overlay" onClick={e=>{if(e.target===e.currentTarget&&!busy)setEditor(null);}}><section role="dialog" aria-modal="true" aria-labelledby="modal-title" className="modal">
      <div className="modal-head"><h2 id="modal-title">{editor.id ? 'Edit task' : 'Create task'}</h2><button aria-label="Close" disabled={busy} onClick={()=>setEditor(null)}>×</button></div>
      <form onSubmit={save}>
        <label>Title<input autoFocus name="title" required maxLength={120} value={editor.title} onChange={change} placeholder="What needs to be done?"/></label>
        <label>Description<textarea name="description" maxLength={1000} rows={3} value={editor.description} onChange={change} placeholder="Add details (optional)"/></label>
        <div className="form-row"><label>Priority<select name="priority" value={editor.priority} onChange={change}>{Object.entries(priorities).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        <label>Status<select name="status" value={editor.status} onChange={change}>{Object.entries(statuses).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
        <label>Due date<input type="date" name="dueDate" value={editor.dueDate} onChange={change}/></label>
        {formError && <div className="error" role="alert">{formError}</div>}
        <div className="modal-actions"><button type="button" disabled={busy} onClick={()=>setEditor(null)}>Cancel</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button></div>
      </form>
    </section></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
