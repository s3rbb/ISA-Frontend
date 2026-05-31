import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('TODO');
  const [projectId, setProjectId] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskRes, projRes, tagRes, commentRes] = await Promise.all([
          api.get(`/tasks/${id}`),
          api.get('/projects'),
          api.get('/tags'),
          api.get(`/tasks/${id}/comments`),
        ]);
        const t = taskRes.data;
        setTask(t);
        setTitle(t.title);
        setStatus(t.status);
        setProjectId(String(t.projectId));
        setSelectedTags(t.tags?.map((tag) => String(tag.id)) || []);
        setProjects(projRes.data);
        setTags(tagRes.data);
        setComments(commentRes.data);
      } catch {
        setError('Failed to load task');
      }
    };
    fetchData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await api.put(`/tasks/${id}`, {
        title,
        status,
        projectId: Number(projectId),
        tagIds: selectedTags.map(Number),
      });
      setTask(res.data);
      setSuccess('Task updated');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/tasks/${id}`);
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/tasks/${id}/comments`, { text: commentText });
      setCommentText('');
      const res = await api.get(`/tasks/${id}/comments`);
      setComments(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${id}/comments/${commentId}`);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  if (!task) return <p>Loading...</p>;

  return (
    <div>
      <div className="page-header">
        <h1>Task: {task.title}</h1>
        <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete Task</button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="card">
        <h2>Edit Task</h2>
        <form onSubmit={handleUpdate} style={{ marginTop: 12 }}>
          <div className="form-group">
            <label>Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="inline-form">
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
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Tags</label>
              <select multiple value={selectedTags} onChange={(e) => setSelectedTags(Array.from(e.target.selectedOptions, o => o.value))}>
                {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-secondary">Save Changes</button>
        </form>
      </div>

      <div className="card comments-section">
        <h2>Comments</h2>
        <form onSubmit={handleAddComment} className="inline-form" style={{ marginTop: 12 }}>
          <div className="form-group" style={{ flex: 1 }}>
            <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Add a comment..." required />
          </div>
          <button type="submit" className="btn btn-secondary">Post</button>
        </form>

        {comments.map((c) => (
          <div key={c.id} className="comment-item">
            <div>
              <p>{c.text}</p>
              <p className="comment-meta">{c.authorUsername} - {new Date(c.createdAt).toLocaleString()}</p>
            </div>
            {(user.role === 'ADMIN' || c.authorUsername === user.username) && (
              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteComment(c.id)}>Delete</button>
            )}
          </div>
        ))}
        {comments.length === 0 && <p style={{ color: '#7d8590', marginTop: 8 }}>No comments yet</p>}
      </div>
    </div>
  );
}
