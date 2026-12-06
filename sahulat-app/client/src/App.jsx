import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './AdminDashboard';

function AppRoutes() {
  const { user, logout } = useAuth();
  if (!user) return <AuthPage />;
  return (
    <>
      <Navbar />
      {user.role === 'Customer' && <CustomerDashboard />}
      {user.role === 'Provider' && <ProviderDashboard />}
      {user.role === 'Admin' && <AdminDashboard user={user} onLogout={logout} />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  );
}
