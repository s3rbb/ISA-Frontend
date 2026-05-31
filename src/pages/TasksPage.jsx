import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('TODO');
  const [projectId, setProjectId] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  const fetchTasks = async () => {
    try {
      const url = filterStatus ? `/tasks?status=${filterStatus}` : '/tasks';
      const res = await api.get(url);
      setTasks(res.data);
    } catch {
      setError('Failed to load tasks');
    }
  };

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [projRes, tagRes] = await Promise.all([
          api.get('/projects'),
          api.get('/tags'),
        ]);
        setProjects(projRes.data);
        setTags(tagRes.data);
      } catch {
      }
    };
    fetchDropdowns();
  }, []);

  useEffect(() => { fetchTasks(); }, [filterStatus]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', {
        title,
        status,
        projectId: Number(projectId),
        tagIds: selectedTags.map(Number),
      });
      setTitle('');
      setStatus('TODO');
      setProjectId('');
      setSelectedTags([]);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const canEdit = (t) => user.role === 'ADMIN' || t.createdByUsername === user.username;

  return (
    <div>
      <div className="page-header">
        <h1>Tasks</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        <h2>Create Task</h2>
        <form onSubmit={handleCreate} style={{ marginTop: 12 }}>
          <div className="inline-form">
            <div className="form-group">
              <label>Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </div>
            <div className="form-group">
              <label>Project</label>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
                <option value="">Select...</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Tags</label>
              <select multiple value={selectedTags} onChange={(e) => setSelectedTags(Array.from(e.target.selectedOptions, o => o.value))}>
                {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-secondary">Create</button>
          </div>
        </form>
      </div>

      <div className="filter-bar">
        <label>Filter by status:</label>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All</option>
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="DONE">DONE</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Status</th>
            <th>Project</th>
            <th>Created By</th>
            <th>Tags</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td><Link to={`/tasks/${t.id}`} className="table-link">{t.title}</Link></td>
              <td><span className={`status-badge status-${t.status}`}>{t.status}</span></td>
              <td>{t.projectName}</td>
              <td>{t.createdByUsername || '-'}</td>
              <td>{t.tags?.map((tag) => <span key={tag.id} className="tag-badge">{tag.name}</span>)}</td>
              <td>
                {canEdit(t) && (
                  <>
                    <Link to={`/tasks/${t.id}`} className="btn btn-secondary btn-sm">Edit</Link>
                    {' '}
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr><td colSpan={7} style={{ textAlign: 'center' }}>No tasks yet</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
