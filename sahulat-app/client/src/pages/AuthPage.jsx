import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'Customer', inviteCode: '', category: 'Electrician', area: 'Gulshan-e-Iqbal'
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const { data } = await api.post(endpoint, form);
      login(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const quickLogin = async (email) => {
    try {
      const { data } = await api.post('/auth/login', { email, password: 'password123' });
      login(data);
    } catch (err) {
      setError('Login failed. Make sure backend server is running on port 5000.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-center gap-2 text-emerald-800 font-bold text-2xl mb-2">
          <ShieldCheck className="w-8 h-8" />
          <span>SAHULAT</span>
        </div>
        <p className="text-center text-gray-500 text-sm mb-6">Trusted Hyperlocal Services in Karachi</p>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          {!isLogin && (
            <input
              type="text" placeholder="Full Name" required
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          )}
          <input
            type="email" placeholder="Email Address" required
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password" placeholder="Password" required
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {!isLogin && (
            <>
              <select
                className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="Customer">Customer</option>
                <option value="Provider">Service Provider</option>
                <option value="Admin">Admin</option>
              </select>

              {form.role === 'Provider' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text" placeholder="Category (e.g. Plumber)"
                    className="border rounded-lg px-3 py-2 text-sm"
                    value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                  <input
                    type="text" placeholder="Area (e.g. DHA)"
                    className="border rounded-lg px-3 py-2 text-sm"
                    value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}
                  />
                </div>
              )}

              {form.role === 'Admin' && (
                <input
                  type="text" placeholder="Admin Invite Code" required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.inviteCode} onChange={(e) => setForm({ ...form, inviteCode: e.target.value })}
                />
              )}
            </>
          )}

          <button className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 rounded-lg font-semibold text-sm">
            {isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <button
          onClick={() => setIsLogin(!isLogin)}
          className="w-full text-center text-xs text-emerald-700 font-medium mt-4 hover:underline"
        >
          {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
        </button>

        <div className="mt-6 pt-4 border-t">
          <p className="text-[11px] text-gray-400 text-center mb-2">Instant Demo Login (Password: password123)</p>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => quickLogin('customer@sahulat.pk')} className="bg-slate-100 hover:bg-slate-200 text-xs py-1.5 rounded font-medium">Customer</button>
            <button onClick={() => quickLogin('provider@sahulat.pk')} className="bg-slate-100 hover:bg-slate-200 text-xs py-1.5 rounded font-medium">Provider</button>
            <button onClick={() => quickLogin('admin@sahulat.pk')} className="bg-slate-100 hover:bg-slate-200 text-xs py-1.5 rounded font-medium">Admin</button>
          </div>
        </div>
      </div>
    </div>
  );
}
