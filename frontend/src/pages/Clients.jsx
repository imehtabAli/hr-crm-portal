import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Briefcase } from 'lucide-react';

const initialForm = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  industry: '',
  address: '',
  notes: '',
};

export default function Clients() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [consultancies, setConsultancies] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchClients = async () => {
    try {
      const params =
        user?.role === 'SUPER_ADMIN' && selectedTenant
          ? { consultancyId: selectedTenant }
          : {};
      const res = await API.get('/clients', { params });
      setClients(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
    if (user?.role === 'SUPER_ADMIN') {
      API.get('/consultancies').then((res) => setConsultancies(res.data)).catch(() => {});
    }
  }, [selectedTenant]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        ...(user?.role === 'SUPER_ADMIN' && selectedTenant ? { consultancyId: selectedTenant } : {}),
      };
      await API.post('/clients', payload);
      setForm(initialForm);
      setShowForm(false);
      fetchClients();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add client');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this client?')) return;
    try {
      await API.delete(`/clients/${id}`);
      fetchClients();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Clients</h2>
          <p className="text-sm text-slate-500 mt-1">Manage hiring clients scoped to your consultancy.</p>
        </div>

        <div className="flex items-center gap-2">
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
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input required placeholder="Client Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Contact Person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={2}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading clients...</p>
      ) : clients.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
          No clients added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {clients.map((client) => (
            <div key={client._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Briefcase className="w-5 h-5" />
                </div>
                <button onClick={() => handleDelete(client._id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-semibold text-slate-900 mt-4">{client.name}</h3>
              {client.industry && <p className="text-xs text-slate-500 mt-0.5">{client.industry}</p>}
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                {client.contactPerson && <p>Contact: {client.contactPerson}</p>}
                {client.email && <p className="truncate">{client.email}</p>}
                {client.phone && <p>{client.phone}</p>}
              </div>
              {user?.role === 'SUPER_ADMIN' && client.consultancyId?.name && (
                <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-400">
                  {client.consultancyId.name}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}