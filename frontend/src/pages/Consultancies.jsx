import { useEffect, useState } from 'react';
import API from '../api/axios';
import { Plus, Trash2, Building2 } from 'lucide-react';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  adminName: '',
  adminEmail: '',
  adminPassword: '',
};

export default function Consultancies() {
  const [consultancies, setConsultancies] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchConsultancies = async () => {
    try {
      const res = await API.get('/consultancies');
      setConsultancies(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch consultancies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultancies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/consultancies', form);
      setForm(initialForm);
      setShowForm(false);
      fetchConsultancies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create consultancy');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this consultancy?')) return;
    try {
      await API.delete(`/consultancies/${id}`);
      fetchConsultancies();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Consultancies</h2>
          <p className="text-sm text-slate-500 mt-1">Manage tenant consultancies and their admin accounts.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition"
        >
          <Plus className="w-4 h-4" />
          Add Consultancy
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-900">New Consultancy</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Consultancy Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input required type="email" placeholder="Consultancy Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase mb-3">Optional: Default Consultancy Admin</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input placeholder="Admin Name" value={form.adminName} onChange={(e) => setForm({ ...form, adminName: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
              <input type="email" placeholder="Admin Email" value={form.adminEmail} onChange={(e) => setForm({ ...form, adminEmail: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
              <input type="password" placeholder="Admin Password" value={form.adminPassword} onChange={(e) => setForm({ ...form, adminPassword: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">
              Create
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading consultancies...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {consultancies.map((c) => (
            <div key={c._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div className="p-2.5 bg-slate-100 rounded-lg">
                    <Building2 className="w-5 h-5 text-slate-700" />
                  </div>
                  <button onClick={() => handleDelete(c._id)} className="text-slate-400 hover:text-red-600 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-semibold text-slate-900 mt-4">{c.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{c.email}</p>
                {c.phone && <p className="text-xs text-slate-500 mt-1">{c.phone}</p>}
                {c.address && <p className="text-xs text-slate-400 mt-1">{c.address}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}