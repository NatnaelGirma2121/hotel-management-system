import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { reportsApi } from "../../services/reports.api.js";

const StatCard = ({ label, value }) => (
  <div className="tag-card p-5">
    <p className="font-mono text-[11px] uppercase tracking-widest2 text-ink/40 mb-2">{label}</p>
    <p className="font-display text-3xl">{value}</p>
  </div>
);

export default function AdminDashboardOverview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    reportsApi.overview().then(setData);
  }, []);

  if (!data) {
    return <div className="p-10 text-ink/40">Loading dashboard…</div>;
  }

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Admin console
      </p>
      <h1 className="font-display text-4xl mb-10">Overview</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-12">
        <StatCard label="Hotels" value={data.totals.hotels} />
        <StatCard label="Rooms" value={data.totals.rooms} />
        <StatCard label="Users" value={data.totals.users} />
        <StatCard label="Occupancy" value={`${data.occupancyRate}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div className="bg-white/50 border border-ink/10 p-6">
          <h2 className="font-display text-lg mb-4">Revenue (last 6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#12181B10" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => `$${v}`} />
              <Line type="monotone" dataKey="total" stroke="#B08D57" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/50 border border-ink/10 p-6">
          <h2 className="font-display text-lg mb-4">Bookings (last 30 days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.bookingsByDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#12181B10" />
              <XAxis dataKey="day" tick={{ fontSize: 9 }} interval={4} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#1F3A3D" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/50 border border-ink/10 p-6">
          <h2 className="font-display text-lg mb-4">Customer growth (last 6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.customerGrowthByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#12181B10" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#8A3324" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/50 border border-ink/10 p-6">
          <h2 className="font-display text-lg mb-4">Most popular rooms</h2>
          <ul className="divide-y divide-ink/10">
            {data.popularRooms.length === 0 && (
              <li className="text-sm text-ink/40 py-4">No confirmed bookings yet.</li>
            )}
            {data.popularRooms.map((r) => (
              <li key={r.roomId} className="flex justify-between py-3 text-sm">
                <span>
                  {r.hotelName} · {r.roomType} {r.roomNumber}
                </span>
                <span className="font-mono text-teal">{r.bookingsCount} bookings</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white/50 border border-ink/10 p-6">
        <h2 className="font-display text-lg mb-4">Payment statistics</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2">
              <th className="pb-2">Provider</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Count</th>
              <th className="pb-2">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {data.paymentStats.map((p) => (
              <tr key={`${p.provider}-${p.status}`}>
                <td className="py-2">{p.provider}</td>
                <td className="py-2">{p.status}</td>
                <td className="py-2 font-mono">{p.count}</td>
                <td className="py-2 font-mono">${p.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
