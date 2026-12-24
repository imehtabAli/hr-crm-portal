import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Building2, Briefcase, UserCheck, Megaphone } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    consultancies: 0,
    clients: 0,
    companies: 0,
    candidates: 0,
    posts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const requests = [
          API.get('/clients'),
          API.get('/companies'),
          API.get('/candidates'),
          API.get('/posts'),
        ];
        if (user?.role === 'SUPER_ADMIN') {
          requests.push(API.get('/consultancies'));
        }

        const results = await Promise.allSettled(requests);
        setStats({
          clients: results[0].status === 'fulfilled' ? results[0].value.data.length : 0,
          companies: results[1].status === 'fulfilled' ? results[1].value.data.length : 0,
          candidates: results[2].status === 'fulfilled' ? results[2].value.data.length : 0,
          posts: results[3].status === 'fulfilled' ? results[3].value.data.length : 0,
          consultancies:
            user?.role === 'SUPER_ADMIN' && results[4]?.status === 'fulfilled'
              ? results[4].value.data.length
              : 0,
        });
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  const cards = [
    ...(user?.role === 'SUPER_ADMIN'
      ? [{ label: 'Consultancies', value: stats.consultancies, icon: Building2, color: 'text-indigo-600 bg-indigo-50' }]
      : []),
    { label: 'Clients', value: stats.clients, icon: Briefcase, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Companies', value: stats.companies, icon: Building2, color: 'text-sky-600 bg-sky-50' },
    { label: 'Candidates', value: stats.candidates, icon: UserCheck, color: 'text-amber-600 bg-amber-50' },
    { label: 'Announcements', value: stats.posts, icon: Megaphone, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome back, {user?.name}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {user?.role === 'SUPER_ADMIN'
            ? 'Global overview across all consultancies.'
            : `Workspace: ${user?.consultancy?.name || user?.consultancyId?.name || 'Your Consultancy'}`}
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between shadow-sm"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
              </div>
              <div className={`p-3 rounded-lg ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}