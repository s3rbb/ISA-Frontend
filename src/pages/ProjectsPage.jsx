import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch {
      setError('Failed to load projects');
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/projects', { name, description });
      setName('');
      setDescription('');
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Projects</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        <h2>Create Project</h2>
        <form onSubmit={handleCreate} className="inline-form" style={{ marginTop: 12 }}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-secondary">Create</button>
        </form>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Owner</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td><Link to={`/projects/${p.id}`} className="table-link">{p.name}</Link></td>
              <td>{p.description || '-'}</td>
              <td>{p.ownerUsername}</td>
              <td>
                {(user.role === 'ADMIN' || p.ownerUsername === user.username) && (
                  <Link to={`/projects/${p.id}`} className="btn btn-secondary btn-sm">Edit</Link>
                )}
                {' '}
                {user.role === 'ADMIN' && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                )}
              </td>
            </tr>
          ))}
          {projects.length === 0 && (
            <tr><td colSpan={5} style={{ textAlign: 'center' }}>No projects yet</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
