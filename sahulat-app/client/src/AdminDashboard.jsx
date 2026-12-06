import React, { useState } from 'react';
import {
  LayoutDashboard, CalendarDays, HardHat, Users, CreditCard, Settings,
  Search, Bell, Home, ArrowRight, Clock, ChevronDown, MoreHorizontal
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const statuses = [
    'Requested',
    'Accepted',
    'On the way',
    'In Progress',
    'Completed',
    'Cancelled',
  ];

  const [bookings, setBookings] = useState([
    {
      id: 'SH-2026-0001',
      customer: 'Kanwal Afrin Sheikh',
      provider: 'Ali Electrician',
      category: 'Electrician',
      area: 'Gulshan-e-Iqbal',
      amount: 1500,
      status: 'In Progress',
      history: [
        { status: 'Requested', at: '10:05 AM PKT', by: 'Customer' },
        { status: 'Accepted', at: '10:12 AM PKT', by: 'Ali Electrician' },
        { status: 'On the way', at: '10:25 AM PKT', by: 'Ali Electrician' },
        { status: 'In Progress', at: '10:45 AM PKT', by: 'Ali Electrician' },
      ],
    },
    {
      id: 'SH-2026-0002',
      customer: 'Bilal Ahmed',
      provider: 'Sara Plumbing',
      category: 'Plumbing',
      area: 'Karachi',
      amount: 2000,
      status: 'Accepted',
      history: [
        { status: 'Requested', at: '11:00 AM PKT', by: 'Customer' },
        { status: 'Accepted', at: '11:08 AM PKT', by: 'Sara Plumbing' },
      ],
    },
    {
      id: 'SH-2026-0003',
      customer: 'Ayesha Tariq',
      provider: 'Fatima AC Repair',
      category: 'AC Repair',
      area: 'Lahore',
      amount: 2500,
      status: 'Completed',
      history: [
        { status: 'Requested', at: '09:15 AM PKT', by: 'Customer' },
        { status: 'Accepted', at: '09:20 AM PKT', by: 'Fatima AC Repair' },
        { status: 'In Progress', at: '09:50 AM PKT', by: 'Fatima AC Repair' },
        { status: 'Completed', at: '11:10 AM PKT', by: 'Fatima AC Repair' },
      ],
    },
    {
      id: 'SH-2026-0004',
      customer: 'Hamza Raza',
      provider: 'Khan Cleaning',
      category: 'Cleaning',
      area: 'Islamabad',
      amount: 1800,
      status: 'Requested',
      history: [
        { status: 'Requested', at: '12:30 PM PKT', by: 'Customer' },
      ],
    },
  ]);

  const [providers, setProviders] = useState([
    { initial: 'A', name: 'Ali Electrician', role: 'Electrician • Lahore', category: 'Electrician', area: 'Lahore', score: 92, verified: true },
    { initial: 'S', name: 'Sara Plumbing', role: 'Plumbing • Karachi', category: 'Plumbing', area: 'Karachi', score: 85, verified: true },
    { initial: 'K', name: 'Khan Cleaning', role: 'Cleaning • Islamabad', category: 'Cleaning', area: 'Islamabad', score: 78, verified: true },
    { initial: 'F', name: 'Fatima AC Repair', role: 'AC Repair • Lahore', category: 'AC Repair', area: 'Lahore', score: 74, verified: true },
    { initial: 'U', name: 'Usman Painter', role: 'Painter • Rawalpindi', category: 'Painter', area: 'Rawalpindi', score: 70, verified: false },
  ]);

  const users = [
    { name: 'Kanwal Afrin Sheikh', email: 'kanwal@sahulat.pk', role: 'Customer', wallet: 'PKR 5,000' },
    { name: 'Bilal Ahmed', email: 'bilal@sahulat.pk', role: 'Customer', wallet: 'PKR 3,200' },
    { name: 'Ali Electrician', email: 'ali.provider@sahulat.pk', role: 'Provider', wallet: 'PKR 14,500' },
    { name: 'Admin User', email: 'admin@sahulat.pk', role: 'Admin', wallet: 'PKR 0' },
  ];

  const [platformName, setPlatformName] = useState('SAHULAT Home Services');
  const [commissionRate, setCommissionRate] = useState(15);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Bookings', icon: CalendarDays },
    { name: 'Providers', icon: HardHat },
    { name: 'Users', icon: Users },
    { name: 'Payments', icon: CreditCard },
    { name: 'Settings', icon: Settings },
  ];

  const q = searchQuery.trim().toLowerCase();

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.customer.toLowerCase().includes(q) ||
      b.provider.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.area.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || b.category === categoryFilter;
    const matchesArea = areaFilter === 'All' || b.area === areaFilter;
    return matchesSearch && matchesStatus && matchesCategory && matchesArea;
  });

  const filteredProviders = providers.filter((p) => {
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      p.area.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesArea = areaFilter === 'All' || p.area === areaFilter;
    return matchesSearch && matchesCategory && matchesArea;
  });

  const filteredUsers = users.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
  );

  const advanceBookingStatus = (id) => {
    setBookings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const idx = statuses.indexOf(item.status);
        const nextStatus = statuses[(idx + 1) % statuses.length];
        const updatedHistory = [
          ...item.history,
          { status: nextStatus, at: 'Just now (PKT)', by: 'Admin' },
        ];
        const updated = { ...item, status: nextStatus, history: updatedHistory };
        if (selectedBooking && selectedBooking.id === id) {
          setSelectedBooking(updated);
        }
        return updated;
      })
    );
  };

  const toggleProviderVerification = (name) => setProviders((prev) => prev.map((p) => (p.name === name ? { ...p, verified: !p.verified } : p)));

  const simulatedRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.amount, 0);

  const stats = [
    { title: 'Total Bookings', value: String(1244 + bookings.length), change: '^ 12% from last month', icon: CalendarDays },
    { title: 'Total Users', value: '3,512', change: '+8% from last month', icon: Users },
    { title: 'Simulated Revenue', value: `PKR ${(1864200 + simulatedRevenue).toLocaleString()}`, change: '+5% from last month', icon: CreditCard },
  ];

  const categories = ['All', ...new Set(bookings.map((b) => b.category))];
  const areas = ['All', ...new Set(bookings.map((b) => b.area))];

  return (
    <div className="flex min-h-screen bg-[#F5F6FA] font-sans text-slate-800">
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center text-white shadow-sm">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">SAHULAT</h1>
              <p className="text-[10px] font-semibold tracking-widest text-slate-400 mt-1">HOME SERVICES</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#4F46E5] to-[#6366F1] text-white shadow-md shadow-indigo-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">A</div>
            <div>
              <p className="text-sm font-semibold text-slate-800 leading-tight">Admin User</p>
              <p className="text-xs text-slate-400">admin@sahulat.pk</p>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-600"><MoreHorizontal className="w-4 h-4" /></button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{activeTab}</h2>
            <p className="text-sm text-slate-500 mt-0.5">Welcome back, here is SAHULAT's overview for Pakistan</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SH-2026, bookings, users..."
                className="pl-10 pr-4 py-2 w-72 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
              />
            </div>

            <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 shadow-sm relative">
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 bg-indigo-600 rounded-full absolute top-2 right-2.5"></span>
            </button>

            <div className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-sm">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-sm bg-emerald-700 text-white text-[9px]">PK</span>
              PK / UTC+5
            </div>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="All">Status: All</option>
            {statuses.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat === 'All' ? 'Category: All' : cat}</option>
            ))}
          </select>

          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            {areas.map((ar) => (
              <option key={ar} value={ar}>{ar === 'All' ? 'Area: All' : ar}</option>
            ))}
          </select>

          {(statusFilter !== 'All' || categoryFilter !== 'All' || areaFilter !== 'All' || searchQuery) && (
            <button
              onClick={() => {
                setStatusFilter('All');
                setCategoryFilter('All');
                setAreaFilter('All');
                setSearchQuery('');
              }}
              className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-semibold hover:bg-indigo-100"
            >
              Reset Filters
            </button>
          )}
        </div>

        {activeTab === 'Dashboard' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-5">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                      <h3 className="text-2xl font-extrabold text-slate-900 my-1">{stat.value}</h3>
                      <p className="text-xs font-semibold text-emerald-600">{stat.change}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Bookings Overview</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Total bookings over the last 6 months</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100">
                      Last 6 Months <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>Bookings
                    </div>
                  </div>
                </div>

                <div className="w-full pt-2">
                  <svg viewBox="0 0 500 180" className="w-full h-52 overflow-visible">
                    <defs>
                      <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {[
                      { y: 20, label: '600' }, { y: 55, label: '400' },
                      { y: 90, label: '200' }, { y: 125, label: '0' },
                    ].map((line, i) => (
                      <g key={i}>
                        <text x="10" y={line.y + 4} className="fill-slate-400 text-[11px]">{line.label}</text>
                        <line x1="45" y1={line.y} x2="480" y2={line.y} stroke="#E2E8F0" strokeWidth="1" />
                      </g>
                    ))}
                    <path d="M 65 130 C 110 110, 140 95, 195 75 C 235 62, 260 92, 295 85 C 340 75, 385 50, 465 22 L 465 140 L 65 140 Z" fill="url(#chartFill)" />
                    <path d="M 65 130 C 110 110, 140 95, 195 75 C 235 62, 260 92, 295 85 C 340 75, 385 50, 465 22" fill="none" stroke="#4F46E5" strokeWidth="2.5" />
                    {[
                      { cx: 65, cy: 130, month: 'May' }, { cx: 145, cy: 96, month: 'Jun' },
                      { cx: 225, cy: 70, month: 'Jul' }, { cx: 305, cy: 83, month: 'Aug' },
                      { cx: 385, cy: 52, month: 'Sep' }, { cx: 465, cy: 22, month: 'Oct' },
                    ].map((pt, i) => (
                      <g key={i}>
                        <circle cx={pt.cx} cy={pt.cy} r="4" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="1.5" />
                        <text x={pt.cx} y="165" textAnchor="middle" className="fill-slate-600 text-[12px] font-medium">{pt.month}</text>
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="text-center text-xs text-slate-600 mt-2 pt-2 border-t border-slate-50">
                  <span className="font-semibold text-slate-800">October 2024: 580 bookings</span> {' '}
                  <span className="font-semibold text-emerald-600">+14% vs September</span>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base font-bold text-slate-900">Top Providers</h3>
                    <button onClick={() => setActiveTab('Providers')} className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600">
                      View All <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {filteredProviders.map((provider, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">{provider.initial}</div>
                          <div className="truncate">
                            <p className="text-sm font-bold text-slate-800 truncate">{provider.name}</p>
                            <p className="text-xs text-slate-400 truncate">{provider.role}</p>
                          </div>
                        </div>

                        <div className="w-28 shrink-0 text-right">
                          <span className="text-xs font-bold text-slate-800">{provider.score}%</span>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${provider.score}%` }}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <span>Updated today at 10:32 AM PKT</span>
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'Bookings' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">Bookings Lifecycle ({filteredBookings.length})</h3>
                <span className="text-xs text-slate-500">Click status to step lifecycle • Click tracking ID for immutable history</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 text-xs">
                      <th className="py-3 px-4">Tracking #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Area</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <button onClick={() => setSelectedBooking(b)} className="font-semibold text-indigo-600 hover:underline">
                            {b.id}
                          </button>
                        </td>
                        <td className="py-3 px-4 font-medium">{b.customer}</td>
                        <td className="py-3 px-4">{b.category}</td>
                        <td className="py-3 px-4">{b.area}</td>
                        <td className="py-3 px-4 font-semibold">PKR {b.amount.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => advanceBookingStatus(b.id)}
                            className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                          >
                            {b.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedBooking && (
              <div className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-slate-900">Status History — {selectedBooking.id} (Read-only Audit Log)</h4>
                  <button onClick={() => setSelectedBooking(null)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
                </div>
                <div className="space-y-2">
                  {selectedBooking.history.map((h, i) => (
                    <div key={i} className="text-xs flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg">
                      <span className="font-semibold text-slate-800">{h.status}</span>
                      <span className="text-slate-500">{h.by} • {h.at}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Providers' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4">Providers ({filteredProviders.length})</h3>
            <div className="space-y-4">
              {filteredProviders.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">{p.initial}</div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.role} • {p.verified ? 'Verified Badge' : 'Pending Verification'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-indigo-600">{p.score}%</span>
                    <button
                      onClick={() => toggleProviderVerification(p.name)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                    >
                      {p.verified ? 'Revoke' : 'Verify'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Users' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4">Users ({filteredUsers.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Wallet</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, idx) => (
                    <tr key={idx} className="border-b border-slate-100">
                      <td className="py-3 px-4 font-semibold">{u.name}</td>
                      <td className="py-3 px-4 text-slate-500">{u.email}</td>
                      <td className="py-3 px-4">{u.role}</td>
                      <td className="py-3 px-4 font-semibold text-emerald-600">{u.wallet}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'Payments' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-medium">Simulated Revenue</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">PKR {(1864200 + simulatedRevenue).toLocaleString()}</h3>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-medium">Platform Commission ({commissionRate}%)</p>
              <h3 className="text-2xl font-extrabold text-indigo-600 mt-1">PKR {Math.round((1864200 + simulatedRevenue) * commissionRate / 100).toLocaleString()}</h3>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-xs text-slate-400 font-medium">Provider Payouts</p>
              <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">PKR {Math.round((1864200 + simulatedRevenue) * (100 - commissionRate) / 100).toLocaleString()}</h3>
            </div>
          </div>
        )}

        {activeTab === 'Settings' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm max-w-lg space-y-4">
            <h3 className="text-base font-bold text-slate-900">Platform Settings</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Platform Name</label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => { setPlatformName(e.target.value); setSettingsSaved(false); }}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Commission (%)</label>
              <input
                type="number"
                value={commissionRate}
                onChange={(e) => { setCommissionRate(Number(e.target.value) || 0); setSettingsSaved(false); }}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <button
              onClick={() => setSettingsSaved(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700"
            >
              Save Settings
            </button>
            {settingsSaved && <p className="text-xs font-semibold text-emerald-600">Settings updated in current session.</p>}
          </div>
        )}
      </main>
    </div>
  );
}



