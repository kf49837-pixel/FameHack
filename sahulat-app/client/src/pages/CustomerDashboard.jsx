import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, CreditCard, PlusCircle, Receipt, XCircle } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function CustomerDashboard() {
  const { updateWallet } = useAuth();
  const socket = useSocket();
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [form, setForm] = useState({
    serviceCategory: 'Electrician', area: 'Gulshan-e-Iqbal', description: '', amount: 1500, providerId: ''
  });

  const loadData = async () => {
    const [bRes, pRes] = await Promise.all([api.get('/bookings'), api.get('/providers/verified')]);
    setBookings(bRes.data);
    setProviders(pRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('booking_updated', (updated) => {
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    });
    return () => socket.off('booking_updated');
  }, [socket]);

  const handleBook = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/bookings', form);
    setBookings([data, ...bookings]);
    setForm({ ...form, description: '' });
  };

  const handlePay = async (booking) => {
    try {
      const idempotencyKey = `pay-${booking._id}-${Date.now()}`;
      const { data } = await api.post(`/bookings/${booking._id}/pay`, { idempotencyKey });
      updateWallet(data.walletBalance);
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? data.booking : b)));
      setReceipt(data.booking);
    } catch (err) {
      alert(err.response?.data?.message || 'Payment failed');
    }
  };

  const handleCancel = async (id) => {
    const { data } = await api.patch(`/bookings/${id}/status`, { status: 'Cancelled' });
    setBookings((prev) => prev.map((b) => (b._id === id ? data : b)));
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border">
        <h2 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-emerald-700" /> Book a Trusted Service
        </h2>
        <form onSubmit={handleBook} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select
            className="border rounded-lg px-3 py-2 text-sm"
            value={form.serviceCategory} onChange={(e) => setForm({ ...form, serviceCategory: e.target.value })}
          >
            <option>Electrician</option>
            <option>Plumber</option>
            <option>AC Technician</option>
            <option>Cleaner</option>
          </select>

          <select
            className="border rounded-lg px-3 py-2 text-sm"
            value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}
          >
            <option>Gulshan-e-Iqbal</option>
            <option>DHA</option>
            <option>Clifton</option>
            <option>North Nazimabad</option>
          </select>

          <select
            className="border rounded-lg px-3 py-2 text-sm"
            value={form.providerId} onChange={(e) => setForm({ ...form, providerId: e.target.value })}
          >
            <option value="">Any Available Verified Provider</option>
            {providers.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.providerProfile?.category} - {p.providerProfile?.area})
              </option>
            ))}
          </select>

          <input
            type="number" placeholder="Estimated Amount (PKR)" required
            className="border rounded-lg px-3 py-2 text-sm"
            value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />

          <input
            type="text" placeholder="Describe your issue (e.g. UPS wiring repair)" required
            className="border rounded-lg px-3 py-2 text-sm md:col-span-2"
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <button className="bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 rounded-lg font-semibold text-sm md:col-span-2">
            Confirm Booking
          </button>
        </form>
      </div>

      {receipt && (
        <div className="bg-emerald-50 border border-emerald-300 p-5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Receipt className="w-8 h-8 text-emerald-700" />
            <div>
              <h3 className="font-bold text-emerald-900">Payment Receipt - {receipt.trackingNumber}</h3>
              <p className="text-xs text-emerald-700">
                Paid PKR {receipt.amount} via Sahulat Wallet - Service: {receipt.serviceCategory} ({receipt.area})
              </p>
            </div>
          </div>
          <button onClick={() => setReceipt(null)} className="text-xs text-emerald-800 underline">Dismiss</button>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-bold text-gray-800">My Bookings ({bookings.length})</h3>
        {bookings.map((b) => (
          <div key={b._id} className="bg-white p-5 rounded-2xl shadow-sm border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded">{b.trackingNumber}</span>
                <span className="font-bold text-gray-800">{b.serviceCategory}</span>
                <span className="text-xs text-gray-500">- {b.area}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{b.description}</p>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="flex items-center gap-1 font-semibold text-emerald-700">
                  <Clock className="w-3.5 h-3.5" /> Status: {b.status}
                </span>
                <span>- Amount: PKR {b.amount}</span>
                <span className={b.paymentStatus === 'Paid' ? 'text-green-600 font-bold' : 'text-amber-600 font-semibold'}>
                  - {b.paymentStatus}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {b.status === 'Requested' && (
                <button
                  onClick={() => handleCancel(b._id)}
                  className="flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  <XCircle className="w-4 h-4" /> Cancel
                </button>
              )}
              {b.status === 'Completed' && b.paymentStatus === 'Pending' && (
                <button
                  onClick={() => handlePay(b)}
                  className="flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs font-semibold"
                >
                  <CreditCard className="w-4 h-4" /> Pay PKR {b.amount}
                </button>
              )}
              {b.paymentStatus === 'Paid' && (
                <span className="flex items-center gap-1 text-green-700 text-xs font-bold bg-green-50 px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" /> Paid
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
