import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Consultancies from './pages/Consultancies';
import Clients from './pages/Clients';
import Companies from './pages/Companies';
import Candidates from './pages/Candidates';
import Announcements from './pages/Announcements';

function ProtectedRoute({ children, superAdminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-slate-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (superAdminOnly && user.role !== 'SUPER_ADMIN') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route
          path="consultancies"
          element={
            <ProtectedRoute superAdminOnly>
              <Consultancies />
            </ProtectedRoute>
          }
        />
        <Route path="clients" element={<Clients />} />
        <Route path="companies" element={<Companies />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="posts" element={<Announcements />} />
      </Route>
    </Routes>
  );
}