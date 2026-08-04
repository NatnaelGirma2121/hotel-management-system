import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { bookingsApi } from "../../services/bookings.api.js";
import { paymentsApi } from "../../services/payments.api.js";

export default function PayBooking() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(false);
  const [payingWith, setPayingWith] = useState(null); // "STRIPE" | "CHAPA" | null

  useEffect(() => {
    bookingsApi.getById(id).then(setBooking).catch(() => setError(true));
  }, [id]);

  const pay = async (provider) => {
    setPayingWith(provider);
    try {
      const { checkoutUrl } = await paymentsApi.initiate(id, provider);
      window.location.href = checkoutUrl; // hand off to the provider's hosted checkout
    } catch {
      setPayingWith(null);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="text-ink/50">We couldn't find that booking.</p>
        <Link to="/dashboard/bookings" className="text-brass-dark font-mono text-sm">
          Back to my bookings
        </Link>
      </div>
    );
  }

  if (!booking) {
    return <div className="mx-auto max-w-2xl px-6 py-24 text-ink/40">Loading…</div>;
  }

  if (booking.status !== "PENDING") {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="text-ink/60 mb-4">
          This booking is already {booking.status.toLowerCase().replace("_", " ")} — no payment needed.
        </p>
        <Link to={`/dashboard/bookings/${id}`} className="text-brass-dark font-mono text-sm">
          View booking
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Almost done
      </p>
      <h1 className="font-display text-4xl mb-8">Complete payment</h1>

      <div className="tag-card p-6 mb-8">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-ink/50">{booking.room.hotel.name}</span>
          <span>Room {booking.room.roomNumber}</span>
        </div>
        <div className="flex justify-between font-mono text-lg border-t border-ink/10 pt-3 mt-3">
          <span>Total</span>
          <span>${booking.totalPrice}</span>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => pay("STRIPE")}
          disabled={!!payingWith}
          className="w-full py-3 bg-ink text-parchment font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors disabled:opacity-60"
        >
          {payingWith === "STRIPE" ? "Redirecting…" : "Pay with card (Stripe)"}
        </button>
        <button
          onClick={() => pay("CHAPA")}
          disabled={!!payingWith}
          className="w-full py-3 border border-brass text-brass-dark font-mono text-sm uppercase tracking-widest2 hover:bg-brass hover:text-ink transition-colors disabled:opacity-60"
        >
          {payingWith === "CHAPA" ? "Redirecting…" : "Pay with Chapa"}
        </button>
      </div>

      <p className="text-xs text-ink/40 mt-6 text-center">
        You'll be taken to your chosen provider's secure checkout, then
        brought back here once payment completes.
      </p>
    </div>
  );
}
