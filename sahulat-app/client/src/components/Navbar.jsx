import { useEffect, useState } from 'react';
import { Bell, LogOut, ShieldCheck, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    socket.on('notification', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((c) => c + 1);
    });
    return () => socket.off('notification');
  }, [socket]);

  const handleMarkRead = async () => {
    setOpen(!open);
    if (unreadCount > 0) {
      await api.patch('/notifications/mark-read');
      setUnreadCount(0);
    }
  };

  if (!user) return null;

  return (
    <nav className="bg-emerald-900 text-white px-6 py-3 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
        <ShieldCheck className="w-6 h-6 text-emerald-300" />
        <span>SAHULAT</span>
        <span className="text-xs bg-emerald-700 px-2 py-0.5 rounded-full uppercase ml-2">
          {user.role}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {user.role === 'Customer' && (
          <div className="flex items-center gap-1.5 bg-emerald-800 px-3 py-1.5 rounded-lg text-sm font-medium">
            <Wallet className="w-4 h-4 text-emerald-300" />
            <span>PKR {user.walletBalance?.toLocaleString()}</span>
          </div>
        )}

        <div className="relative">
          <button onClick={handleMarkRead} className="relative p-2 hover:bg-emerald-800 rounded-full">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 bg-white text-gray-800 rounded-xl shadow-xl border z-50 max-h-80 overflow-y-auto">
              <div className="p-3 border-b font-semibold text-sm text-gray-700">Notifications</div>
              {notifications.length === 0 ? (
                <p className="p-4 text-xs text-gray-500 text-center">No notifications yet</p>
              ) : (
                notifications.map((n) => (
                  <div key={n._id} className="p-3 border-b text-xs hover:bg-gray-50">
                    <p className="font-medium text-gray-800">{n.message}</p>
                    <span className="text-[10px] text-gray-400">
                      {new Date(n.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <span className="text-sm hidden sm:inline text-emerald-100">{user.name}</span>
        <button
          onClick={logout}
          className="flex items-center gap-1 bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg text-xs font-semibold"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>
    </nav>
  );
}
