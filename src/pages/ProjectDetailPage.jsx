import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(`/projects/${id}`);
        setProject(res.data);
        setName(res.data.name);
        setDescription(res.data.description || '');
      } catch {
        setError('Failed to load project');
      }
    };
    fetchData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.put(`/projects/${id}`, { name, description });
      setProject(res.data);
      setSuccess('Project updated');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update project');
    }
  };

  if (!project) return <p>Loading...</p>;

  return (
    <div>
      <div className="page-header">
        <h1>Project: {project.name}</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="card">
        <h2>Edit Project</h2>
        <form onSubmit={handleUpdate} style={{ marginTop: 12 }}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-secondary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
