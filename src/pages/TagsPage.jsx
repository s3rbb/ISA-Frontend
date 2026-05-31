import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();

  const fetchTags = async () => {
    try {
      const res = await api.get('/tags');
      setTags(res.data);
    } catch {
      setError('Failed to load tags');
    }
  };

  useEffect(() => { fetchTags(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tags', { name });
      setName('');
      fetchTags();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create tag');
    }
  };

  const handleUpdate = async (id) => {
    setError('');
    try {
      await api.put(`/tags/${id}`, { name: editName });
      setEditId(null);
      setEditName('');
      fetchTags();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update tag');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tags/${id}`);
      fetchTags();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete tag');
    }
  };

  const canEdit = (tag) => user.role === 'ADMIN' || tag.createdByUsername === user.username;

  return (
    <div>
      <div className="page-header">
        <h1>Tags</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        <h2>Create Tag</h2>
        <form onSubmit={handleCreate} className="inline-form" style={{ marginTop: 12 }}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-secondary">Create</button>
        </form>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Created By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tags.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>
                {editId === t.id ? (
                  <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} style={{ padding: '4px 8px' }} />
                ) : (
                  <span className="tag-badge">{t.name}</span>
                )}
              </td>
              <td>{t.createdByUsername || '-'}</td>
              <td>
                {editId === t.id ? (
                  <>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleUpdate(t.id)}>Save</button>{' '}
                    <button className="btn btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    {canEdit(t) && (
                      <button className="btn btn-secondary btn-sm" onClick={() => { setEditId(t.id); setEditName(t.name); }}>Edit</button>
                    )}
                    {user.role === 'ADMIN' && (
                      <>{' '}<button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>Delete</button></>
                    )}
                  </>
                )}
              </td>
            </tr>
          ))}
          {tags.length === 0 && (
            <tr><td colSpan={4} style={{ textAlign: 'center' }}>No tags yet</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
