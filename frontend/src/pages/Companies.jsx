import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Building2 } from 'lucide-react';

const initialForm = {
  name: '',
  industry: '',
  website: '',
  hrContact: '',
  email: '',
  phone: '',
  location: '',
};

export default function Companies() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [consultancies, setConsultancies] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async () => {
    try {
      const params =
        user?.role === 'SUPER_ADMIN' && selectedTenant
          ? { consultancyId: selectedTenant }
          : {};
      const res = await API.get('/companies', { params });
      setCompanies(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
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
      await API.post('/companies', payload);
      setForm(initialForm);
      setShowForm(false);
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add company');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this company?')) return;
    try {
      await API.delete(`/companies/${id}`);
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Companies</h2>
          <p className="text-sm text-slate-500 mt-1">Track partner companies and HR contacts.</p>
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
            Add Company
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
            <input required placeholder="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="HR Contact Name" value={form.hrContact} onChange={(e) => setForm({ ...form, hrContact: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input type="email" placeholder="HR Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm" />
            <input placeholder="Website URL" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm md:col-span-3" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading companies...</p>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Company</th>
                  <th className="px-4 py-3 font-medium">Industry</th>
                  <th className="px-4 py-3 font-medium">HR Contact</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  {user?.role === 'SUPER_ADMIN' && <th className="px-4 py-3 font-medium">Consultancy</th>}
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      No companies found.
                    </td>
                  </tr>
                ) : (
                  companies.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 font-medium text-slate-900">
                          <Building2 className="w-4 h-4 text-sky-600" />
                          {c.name}
                        </div>
                        {c.website && <div className="text-xs text-slate-400 ml-6">{c.website}</div>}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.industry || '-'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        <div>{c.hrContact || '-'}</div>
                        <div className="text-xs text-slate-400">{c.email || c.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.location || '-'}</td>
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
      )}
    </div>
  );
}