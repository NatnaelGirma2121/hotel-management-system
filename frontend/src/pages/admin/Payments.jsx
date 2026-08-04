import { useEffect, useState } from "react";
import { paymentsApi } from "../../services/payments.api.js";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentsApi
      .listAll({ limit: 50 })
      .then((res) => setPayments(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <h1 className="font-display text-4xl mb-8">Payments</h1>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : (
        <div className="bg-white/50 border border-ink/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2 border-b border-ink/10">
                <th className="p-4">Guest</th>
                <th className="p-4">Hotel / Room</th>
                <th className="p-4">Provider</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-4">
                    {p.booking.user.firstName} {p.booking.user.lastName}
                  </td>
                  <td className="p-4">
                    {p.booking.room.hotel.name} · {p.booking.room.roomNumber}
                  </td>
                  <td className="p-4 font-mono text-xs">{p.provider}</td>
                  <td className="p-4 font-mono">
                    {p.amount} {p.currency}
                  </td>
                  <td className="p-4 font-mono text-xs">{p.status}</td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-ink/40">
                    No payments yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
