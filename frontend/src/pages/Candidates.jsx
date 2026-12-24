import { useEffect, useState, useRef } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Upload, Search, Trash2 } from 'lucide-react';

export default function Candidates() {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [consultancies, setConsultancies] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    skills: '',
    experience: '',
    currentLocation: '',
  });

  const fetchCandidates = async (searchVal = search) => {
    try {
      const params = {};
      if (searchVal) params.search = searchVal;
      if (user?.role === 'SUPER_ADMIN' && selectedTenant) {
        params.consultancyId = selectedTenant;
      }
      const res = await API.get('/candidates', { params });
      setCandidates(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load candidates');
    }
  };

  useEffect(() => {
    fetchCandidates();
    if (user?.role === 'SUPER_ADMIN') {
      API.get('/consultancies').then((res) => setConsultancies(res.data)).catch(() => {});
    }
  }, [selectedTenant]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        ...(user?.role === 'SUPER_ADMIN' && selectedTenant ? { consultancyId: selectedTenant } : {}),
      };
      await API.post('/candidates', payload);
      setForm({ name: '', email: '', phone: '', skills: '', experience: '', currentLocation: '' });
      setShowForm(false);
      setMessage('Candidate added successfully.');
      fetchCandidates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add candidate');
    }
  };

  const handleBulkUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    if (user?.role === 'SUPER_ADMIN' && selectedTenant) {
      formData.append('consultancyId', selectedTenant);
    }

    setUploading(true);
    try {
      const res = await API.post('/candidates/bulk-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage(res.data.message);
      fetchCandidates();
    } catch (err) {
      setError(err.response?.data?.message || 'Bulk upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this candidate?')) return;
    try {
      await API.delete(`/candidates/${id}`);
      fetchCandidates();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Candidates</h2>
          <p className="text-sm text-slate-500 mt-1">Manage candidates or bulk upload via Excel (.xlsx) / CSV.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.role === 'SUPER_ADMIN' && (
            <select
              value={selectedTenant}
              onChange={(e) => setSelectedTenant(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">All Consultancies</option>
              {consultancies.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          )}

          <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleBulkUpload} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Bulk Upload Excel/CSV'}
          </button>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Add Candidate
          </button>
        </div>
      </div>

      {message && <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{message}</div>}
      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Skills (comma separated)" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Experience (e.g. 2 years)" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Location" value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      {/* Search bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchCandidates(search);
        }}
        className="mb-4 flex gap-2 max-w-md"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          />
        </div>
        <button type="submit" className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium">
          Search
        </button>
      </form>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Skills</th>
                <th className="px-4 py-3 font-medium">Experience</th>
                <th className="px-4 py-3 font-medium">Status</th>
                {user?.role === 'SUPER_ADMIN' && <th className="px-4 py-3 font-medium">Consultancy</th>}
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No candidates found.
                  </td>
                </tr>
              ) : (
                candidates.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{c.phone}</div>
                      <div className="text-xs text-slate-400">{c.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {Array.isArray(c.skills) ? c.skills.join(', ') : c.skills}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.experience}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                        {c.status || 'NEW'}
                      </span>
                    </td>
                    {user?.role === 'SUPER_ADMIN' && (
                      <td className="px-4 py-3 text-slate-500">{c.consultancyId?.name || '-'}</td>
                    )}
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleDelete(c._id)} className="text-slate-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}