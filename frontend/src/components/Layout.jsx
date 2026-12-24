import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  Users,
  Briefcase,
  UserCheck,
  Megaphone,
  LogOut,
} from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    ...(user?.role === 'SUPER_ADMIN'
      ? [{ to: '/consultancies', label: 'Consultancies', icon: Building2 }]
      : []),
    { to: '/clients', label: 'Clients', icon: Briefcase },
    { to: '/companies', label: 'Companies', icon: Building2 },
    { to: '/candidates', label: 'Candidates', icon: UserCheck },
    { to: '/posts', label: 'Announcements', icon: Megaphone },
  ];

  const tenancyLabel =
    user?.role === 'SUPER_ADMIN'
      ? 'Global Access'
      : user?.consultancy?.name || user?.consultancyId?.name || 'Consultancy';

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-lg font-bold text-white tracking-tight">HR CRM Portal</h1>
          <p className="text-xs text-slate-400 mt-1">{tenancyLabel}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="mb-3 px-2">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <Users className="w-3 h-3" />
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-red-600/20 hover:text-red-300 transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}