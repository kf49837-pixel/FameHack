import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle, FileUp } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const NEXT_STATUS = {
  Requested: 'Accepted',
  Accepted: 'On the way',
  'On the way': 'In Progress',
  'In Progress': 'Completed',
};

export default function ProviderDashboard() {
  const { user, login } = useAuth();
  const socket = useSocket();
  const [bookings, setBookings] = useState([]);
  const [files, setFiles] = useState(null);

  const loadJobs = async () => {
    const { data } = await api.get('/bookings');
    setBookings(data);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on('new_job', (job) => setBookings((prev) => [job, ...prev]));
    socket.on('booking_updated', (updated) => {
      setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    });
    return () => {
      socket.off('new_job');
      socket.off('booking_updated');
    };
  }, [socket]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files) return;
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('documents', f));
    const { data } = await api.post('/providers/upload-docs', formData);
    login({ ...user, providerProfile: data.providerProfile });
    alert('Documents uploaded for Admin verification!');
  };

  const advanceStatus = async (booking) => {
    const next = NEXT_STATUS[booking.status];
    if (!next) return;
    const { data } = await api.patch(`/bookings/${booking._id}/status`, { status: next });
    setBookings((prev) => prev.map((b) => (b._id === booking._id ? data : b)));
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-lg text-gray-800">Provider Verification Status</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Category: {user.providerProfile?.category} - Area: {user.providerProfile?.area}
          </p>
          <span className={`inline-block mt-2 text-xs font-bold px-2.5 py-1 rounded-full ${
            user.providerProfile?.verificationStatus === 'Verified'
              ? 'bg-green-100 text-green-800'
              : 'bg-amber-100 text-amber-800'
          }`}>
            {user.providerProfile?.verificationStatus || 'Pending'}
          </span>
        </div>

        <form onSubmit={handleUpload} className="flex items-center gap-2">
          <input type="file" multiple onChange={(e) => setFiles(e.target.files)} className="text-xs border p-1.5 rounded-lg" />
          <button className="flex items-center gap-1 bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-semibold">
            <FileUp className="w-4 h-4" /> Upload CNIC / Cert
          </button>
        </form>
      </div>

      <div className="space-y-3">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-emerald-700" /> Assigned & Open Jobs ({bookings.length})
        </h3>
        {bookings.map((b) => (
          <div key={b._id} className="bg-white p-5 rounded-2xl shadow-sm border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded">{b.trackingNumber}</span>
                <span className="font-bold">{b.serviceCategory}</span>
                <span className="text-xs text-gray-500">- {b.area}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{b.description}</p>
              <p className="text-xs text-gray-500 mt-1">
                Customer: {b.customer?.name} - Payout: PKR {b.amount} - Current: <strong>{b.status}</strong>
              </p>
            </div>

            <div>
              {NEXT_STATUS[b.status] ? (
                <button
                  onClick={() => advanceStatus(b)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs font-semibold"
                >
                  Mark as "{NEXT_STATUS[b.status]}"
                </button>
              ) : (
                <span className="flex items-center gap-1 text-xs font-bold text-green-700">
                  <CheckCircle className="w-4 h-4" /> {b.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
