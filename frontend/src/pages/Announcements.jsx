import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Megaphone, Eye, EyeOff } from 'lucide-react';

export default function Announcements() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [posts, setPosts] = useState([]);
  const [consultancies, setConsultancies] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await API.get('/posts');
      setPosts(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    if (isSuperAdmin) {
      API.get('/consultancies').then((res) => setConsultancies(res.data)).catch(() => {});
    }
  }, [isSuperAdmin]);

  const toggleSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/posts', {
        title,
        content,
        visibility,
        targetConsultancies: visibility === 'SPECIFIC' ? selectedIds : [],
        hiddenConsultancies: visibility === 'EXCLUDE' ? selectedIds : [],
      });
      setTitle('');
      setContent('');
      setVisibility('ALL');
      setSelectedIds([]);
      setShowForm(false);
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish post');
    }
  };

  const handleToggleHide = async (post, consultancyId) => {
    try {
      const currentHidden = (post.hiddenConsultancies || []).map((c) =>
        typeof c === 'string' ? c : c._id
      );
      const isHidden = currentHidden.includes(consultancyId);
      const updatedHidden = isHidden
        ? currentHidden.filter((id) => id !== consultancyId)
        : [...currentHidden, consultancyId];

      await API.patch(`/posts/${post._id}/visibility`, {
        visibility: updatedHidden.length > 0 ? 'EXCLUDE' : 'ALL',
        hiddenConsultancies: updatedHidden,
      });
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update visibility');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await API.delete(`/posts/${id}`);
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Announcements</h2>
          <p className="text-sm text-slate-500 mt-1">
            {isSuperAdmin
              ? 'Broadcast updates with WhatsApp-style hide/unhide privacy per consultancy.'
              : 'Updates and broadcasts shared with your consultancy.'}
          </p>
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            New Broadcast
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {showForm && isSuperAdmin && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm space-y-4">
          <input
            required
            placeholder="Announcement Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <textarea
            required
            placeholder="Write broadcast message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />

          <div>
            <label className="block text-xs font-medium text-slate-500 uppercase mb-2">Privacy Mode</label>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'ALL', label: 'Everyone (All Consultancies)' },
                { key: 'EXCLUDE', label: 'Everyone Except...' },
                { key: 'SPECIFIC', label: 'Only Share With...' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setVisibility(opt.key);
                    setSelectedIds([]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    visibility === opt.key
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {visibility !== 'ALL' && (
            <div className="flex flex-wrap gap-2 pt-1">
              {consultancies.map((c) => {
                const active = selectedIds.includes(c._id);
                return (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => toggleSelection(c._id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                      active
                        ? visibility === 'EXCLUDE'
                          ? 'bg-red-50 text-red-700 border-red-300'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Publish</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading announcements...</p>
      ) : posts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
          No announcements visible for your account.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const hiddenIds = (post.hiddenConsultancies || []).map((c) =>
              typeof c === 'string' ? c : c._id
            );
            return (
              <div key={post._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
                      <Megaphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{post.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Posted by {post.createdBy?.name || 'Admin'} ·{' '}
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {isSuperAdmin && (
                    <button onClick={() => handleDelete(post._id)} className="text-slate-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-700 mt-4 whitespace-pre-line">{post.content}</p>

                {isSuperAdmin && consultancies.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-500 mb-2">
                      Quick Visibility Toggle (Click to hide/unhide):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {consultancies.map((c) => {
                        const isHidden = hiddenIds.includes(c._id);
                        return (
                          <button
                            key={c._id}
                            onClick={() => handleToggleHide(post, c._id)}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition ${
                              isHidden
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}