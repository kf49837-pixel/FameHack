import React, { useState, useMemo, useEffect } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AdminDashboard({
  bookings = [],
  providers = [],
  users = [],
  user = { name: "Admin User", email: "admin@sahulat.pk" },
  onLogout = () => {},
}) {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [range, setRange] = useState("Last 6 Months");
  const [liveCount, setLiveCount] = useState(bookings.length);
  const [liveAlert, setLiveAlert] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    setLiveCount(bookings.length);
  }, [bookings.length]);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => setSocketConnected(true));
    socket.on("disconnect", () => setSocketConnected(false));

    socket.on("new_job", (payload) => {
      setLiveCount((prev) => prev + 1);
      const code = payload?.trackingCode || payload?.bookingId || "New Booking";
      setLiveAlert("Live Socket.IO: New booking received (" + code + ")");
    });

    socket.on("booking_updated", (payload) => {
      const code = payload?.trackingCode || payload?.bookingId || "Booking";
      const status = payload?.status || "Updated";
      setLiveAlert("Live Socket.IO: " + code + " -> " + status);
    });

    return () => socket.disconnect();
  }, []);

  const navItems = [
    "Dashboard",
    "Bookings",
    "Providers",
    "Users",
    "Payments",
    "Settings",
  ];

  const totalBookings = (bookings.length ? liveCount : 0) || 1248;
  const totalUsers = users.length || 3512;
  const activeProviders = providers.length || 62;

  const topProviders = useMemo(() => {
    if (providers.length > 0) {
      return providers.slice(0, 5).map((p, idx) => ({
        name: p.name || `Provider ${idx + 1}`,
        meta: `${p.category || "Service"} • ${p.area || "Karachi"}`,
        score: p.completionRate || Math.max(65, 92 - idx * 6),
      }));
    }
    return [
      { name: "Ali Electrician", meta: "Electrician • Lahore", score: 92 },
      { name: "Sara Plumbing", meta: "Plumbing • Karachi", score: 85 },
      { name: "Khan Cleaning", meta: "Cleaning • Islamabad", score: 78 },
      { name: "Fatima AC Repair", meta: "AC Repair • Lahore", score: 74 },
      { name: "Usman Painter", meta: "Painter • Rawalpindi", score: 70 },
    ];
  }, [providers]);

  const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
  const chartPoints = [190, 275, 360, 305, 455, 580];

  const svgCoords = chartPoints.map((val, i) => {
    const x = 55 + i * 95;
    const y = 185 - (val / 600) * 155;
    return { x, y };
  });

  const linePath = svgCoords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");

  const areaPath = `${linePath} L ${svgCoords[svgCoords.length - 1].x} 185 L ${
    svgCoords[0].x
  } 185 Z`;

  return (
    <div className="min-h-screen bg-[#f4f5f9] text-slate-800 flex">
      <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#5b4ce6] flex items-center justify-center text-white font-bold shadow-sm">
              S
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
                SAHULAT
              </div>
              <div className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mt-1">
                HOME SERVICES
              </div>
            </div>
          </div>

          <nav className="px-3 mt-2 space-y-1">
            {navItems.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveNav(item)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-[#5b4ce6] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-current opacity-70" />
                  <span>{item}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#5b4ce6] text-white text-sm font-bold flex items-center justify-center shrink-0">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">
                {user?.name || "Admin User"}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {user?.email || "admin@sahulat.pk"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            className="text-xs text-slate-400 hover:text-rose-600 px-2 py-1 rounded"
          >
            Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/90 backdrop-blur border-b border-slate-200/80 px-7 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {activeNav}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Welcome back, here is SAHULAT&apos;s overview for Pakistan
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                socketConnected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              {socketConnected ? "Socket.IO Live" : "Socket.IO Idle"}
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bookings, users, providers..."
              className="w-64 sm:w-72 bg-[#f4f5f9] border border-slate-200 rounded-full px-4 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#5b4ce6]"
            />
            <button
              type="button"
              aria-label="Notifications"
              className="w-9 h-9 rounded-full bg-[#f4f5f9] border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-200/60"
            >
              🔔
            </button>
            <span className="px-3 py-1.5 rounded-full bg-[#f4f5f9] border border-slate-200 text-xs font-semibold text-slate-700">
              PK / UTC+5
            </span>
          </div>
        </header>

        <main className="p-7 space-y-6 max-w-[1400px] w-full mx-auto">
          {liveAlert && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between">
              <span>{liveAlert}</span>
              <button
                type="button"
                onClick={() => setLiveAlert("")}
                className="text-emerald-700 hover:underline ml-4"
              >
                Dismiss
              </button>
            </div>
          )}

          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#eef2ff] text-[#5b4ce6] flex items-center justify-center font-bold">
                  📅
                </div>
                <span className="text-sm font-medium text-slate-500">
                  Total Bookings
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-4">
                {totalBookings.toLocaleString()}
              </div>
              <div className="text-xs font-semibold text-emerald-600 mt-2">
                ^ 12% from last month
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#eef2ff] text-[#5b4ce6] flex items-center justify-center font-bold">
                  👥
                </div>
                <span className="text-sm font-medium text-slate-500">
                  Total Users
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-4">
                {totalUsers.toLocaleString()}
              </div>
              <div className="text-xs font-semibold text-emerald-600 mt-2">
                +8% from last month
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#eef2ff] text-[#5b4ce6] flex items-center justify-center font-bold">
                  🛠️
                </div>
                <span className="text-sm font-medium text-slate-500">
                  Active Providers
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-4">
                {activeProviders.toLocaleString()}
              </div>
              <div className="text-xs font-semibold text-emerald-600 mt-2">
                +5% from last month
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Bookings Overview
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Total bookings over the last 6 months
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                    className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                  >
                    <option>Last 6 Months</option>
                    <option>Last 3 Months</option>
                  </select>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5b4ce6]">
                    <span className="w-2 h-2 rounded-full bg-[#5b4ce6]" />
                    Bookings
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <svg viewBox="0 0 640 215" className="w-full h-56 overflow-visible">
                  <defs>
                    <linearGradient id="sahulatAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5b4ce6" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#5b4ce6" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[600, 400, 200, 0].map((tick) => {
                    const y = 185 - (tick / 600) * 155;
                    return (
                      <g key={tick}>
                        <text
                          x="36"
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-400 text-[11px]"
                        >
                          {tick}
                        </text>
                        <line
                          x1="48"
                          y1={y}
                          x2="625"
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray={tick === 0 ? "0" : "3 3"}
                        />
                      </g>
                    );
                  })}

                  <path d={areaPath} fill="url(#sahulatAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#5b4ce6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {svgCoords.map((pt, idx) => (
                    <text
                      key={months[idx]}
                      x={pt.x}
                      y="206"
                      textAnchor="middle"
                      className="fill-slate-500 text-[11px] font-medium"
                    >
                      {months[idx]}
                    </text>
                  ))}
                </svg>
              </div>

              <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-600">
                <strong className="font-semibold text-slate-800">
                  October 2024: 580 bookings
                </strong>{" "}
                •{" "}
                <span className="text-emerald-600 font-semibold">
                  +14% vs September
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-bold text-slate-900">
                    Top Providers
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav("Providers")}
                    className="text-xs font-semibold text-[#5b4ce6] hover:underline"
                  >
                    View All →
                  </button>
                </div>

                <div className="space-y-4">
                  {topProviders.map((prov, idx) => {
                    const colors = [
                      "bg-[#5b4ce6]",
                      "bg-indigo-500",
                      "bg-violet-500",
                      "bg-blue-500",
                      "bg-indigo-400",
                    ];
                    return (
                      <div
                        key={prov.name}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg ${
                              colors[idx % colors.length]
                            } text-white text-xs font-bold flex items-center justify-center shrink-0`}
                          >
                            {prov.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800 truncate">
                              {prov.name}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {prov.meta}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="w-24 sm:w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#5b4ce6] rounded-full"
                              style={{ width: `${prov.score}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-800 w-9 text-right">
                            {prov.score}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-[11px] text-slate-500">
                  🕒 Updated today at 10:32 AM PKT
                </span>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}