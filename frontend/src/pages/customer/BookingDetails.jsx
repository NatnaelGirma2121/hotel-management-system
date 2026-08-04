import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { bookingsApi } from "../../services/bookings.api.js";

export default function BookingDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const paymentFlag = searchParams.get("payment"); // "success" | "cancelled" | "processing" | null
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = () => bookingsApi.getById(id).then(setBooking).catch(() => setError(true));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    if (!confirm("Cancel this booking? This can't be undone.")) return;
    setCancelling(true);
    try {
      await bookingsApi.cancel(id);
      await load();
    } finally {
      setCancelling(false);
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

  const canCancel = !["CANCELLED", "CHECKED_OUT", "NO_SHOW"].includes(booking.status);

  return (
    <div className="mx-auto max-w-2xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Booking confirmation
      </p>
      <h1 className="font-display text-4xl mb-8">
        {booking.room.hotel.name} · Room {booking.room.roomNumber}
      </h1>

      <div className="tag-card p-6 space-y-3 mb-8">
        <div className="flex justify-between text-sm">
          <span className="text-ink/50">Status</span>
          <span className="font-mono">{booking.status.replace("_", " ")}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink/50">Check-in</span>
          <span>{new Date(booking.checkIn).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink/50">Check-out</span>
          <span>{new Date(booking.checkOut).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink/50">Guests</span>
          <span>{booking.guestsCount}</span>
        </div>
        {booking.specialRequests && (
          <div className="flex justify-between text-sm gap-4">
            <span className="text-ink/50 shrink-0">Requests</span>
            <span className="text-right">{booking.specialRequests}</span>
          </div>
        )}
        <div className="border-t border-ink/10 pt-3 flex justify-between font-mono">
          <span>Total</span>
          <span className="text-lg">${booking.totalPrice}</span>
        </div>
      </div>

      {paymentFlag === "success" && booking.status === "PENDING" && (
        <p className="text-sm text-teal mb-6">
          Payment received — this page will show "Confirmed" shortly (Stripe/Chapa can take a
          few seconds to notify us).
        </p>
      )}
      {paymentFlag === "cancelled" && (
        <p className="text-sm text-ember mb-6">Payment was cancelled — your room is still held for now.</p>
      )}

      {booking.status === "PENDING" && !paymentFlag && (
        <div className="mb-6">
          <p className="text-sm text-brass-dark mb-3">
            This booking is held but not yet paid.
          </p>
          <Link
            to={`/dashboard/bookings/${id}/pay`}
            className="inline-block py-3 px-6 bg-brass text-ink font-mono text-sm uppercase tracking-widest2 hover:bg-brass-light transition-colors"
          >
            Pay now
          </Link>
        </div>
      )}

      {canCancel && (
        <button
          onClick={handleCancel}
          disabled={cancelling}
          className="py-3 px-6 border border-ember/40 text-ember font-mono text-sm uppercase tracking-widest2 hover:bg-ember hover:text-parchment transition-colors disabled:opacity-60"
        >
          {cancelling ? "Cancelling…" : "Cancel booking"}
        </button>
      )}
    </div>
  );
}
