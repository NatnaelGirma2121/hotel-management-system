import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { roomsApi } from "../../services/rooms.api.js";
import { bookingsApi } from "../../services/bookings.api.js";
import { useAuth } from "../../context/AuthContext.jsx";

const STEPS = ["Dates", "Guest details", "Review"];

const nights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  const ms = new Date(checkOut) - new Date(checkIn);
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
};

export default function BookRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    defaultValues: {
      checkIn: "",
      checkOut: "",
      guestsCount: 1,
      specialRequests: "",
    },
  });

  const values = watch();
  const nightCount = nights(values.checkIn, values.checkOut);
  const total = room ? (Number(room.pricePerNight) * nightCount).toFixed(2) : "0.00";

  useEffect(() => {
    roomsApi.getById(roomId).then(setRoom);
  }, [roomId]);

  const goNext = async () => {
    const fieldsPerStep = [["checkIn", "checkOut", "guestsCount"], [], []];
    const valid = await trigger(fieldsPerStep[step]);
    if (!valid) return;
    if (step === 0 && nightCount <= 0) return; // guarded by validation below too
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const onConfirm = async () => {
    setServerError(null);
    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        roomId,
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        guestsCount: Number(values.guestsCount),
        specialRequests: values.specialRequests || undefined,
      });
      // Payment is a real step now — take the guest there to actually pay.
      navigate(`/dashboard/bookings/${booking.id}/pay`);
    } catch (err) {
      setServerError(err.response?.data?.message || "Couldn't complete that booking. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!room) {
    return <div className="mx-auto max-w-3xl px-6 py-24 text-ink/40">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        {room.hotel.name} · Room {room.roomNumber}
      </p>
      <h1 className="font-display text-4xl mb-10">Book your stay</h1>

      {/* Step indicator — a real sequence, so numbering is earned here */}
      <ol className="flex items-center gap-3 mb-10 font-mono text-xs uppercase tracking-widest2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-3">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                i <= step ? "bg-ink text-parchment border-ink" : "border-ink/20 text-ink/40"
              }`}
            >
              {i + 1}
            </span>
            <span className={i <= step ? "text-ink" : "text-ink/40"}>{label}</span>
            {i < STEPS.length - 1 && <span className="w-8 h-px bg-ink/15 ml-2" />}
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit(onConfirm)}>
        {step === 0 && (
          <div className="space-y-5 max-w-md">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                Check in
              </label>
              <input
                type="date"
                {...register("checkIn", { required: "Required" })}
                className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
              />
              {errors.checkIn && <p className="text-ember text-sm mt-1">{errors.checkIn.message}</p>}
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                Check out
              </label>
              <input
                type="date"
                {...register("checkOut", {
                  required: "Required",
                  validate: (v) => nights(values.checkIn, v) > 0 || "Must be after check-in",
                })}
                className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
              />
              {errors.checkOut && (
                <p className="text-ember text-sm mt-1">{errors.checkOut.message}</p>
              )}
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                Guests
              </label>
              <input
                type="number"
                min={1}
                max={room.capacity}
                {...register("guestsCount", {
                  required: true,
                  max: { value: room.capacity, message: `This room sleeps up to ${room.capacity}` },
                })}
                className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
              />
              {errors.guestsCount && (
                <p className="text-ember text-sm mt-1">{errors.guestsCount.message}</p>
              )}
            </div>
            {nightCount > 0 && (
              <p className="font-mono text-sm text-teal">
                {nightCount} night{nightCount > 1 ? "s" : ""} · ${total} total
              </p>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5 max-w-md">
            <p className="text-sm text-ink/60">
              Booking as <span className="text-ink">{user.firstName} {user.lastName}</span> ({user.email})
            </p>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                Special requests (optional)
              </label>
              <textarea
                rows={4}
                {...register("specialRequests")}
                placeholder="Late arrival, high floor, anything else we should know…"
                className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none resize-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="tag-card p-6 max-w-md space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-ink/50">Room</span>
              <span>{room.roomType} · {room.roomNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink/50">Dates</span>
              <span>{values.checkIn} → {values.checkOut}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink/50">Guests</span>
              <span>{values.guestsCount}</span>
            </div>
            {values.specialRequests && (
              <div className="flex justify-between text-sm gap-4">
                <span className="text-ink/50 shrink-0">Requests</span>
                <span className="text-right">{values.specialRequests}</span>
              </div>
            )}
            <div className="border-t border-ink/10 pt-3 flex justify-between font-mono">
              <span>Total</span>
              <span className="text-lg">${total}</span>
            </div>
          </div>
        )}

        {serverError && <p className="text-ember text-sm mt-6">{serverError}</p>}

        <div className="flex gap-4 mt-10">
          {step > 0 && (
            <button
              type="button"
              onClick={goBack}
              className="py-3 px-6 border border-ink/20 font-mono text-sm uppercase tracking-widest2 hover:border-ink transition-colors"
            >
              Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="py-3 px-6 bg-ink text-parchment font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="py-3 px-6 bg-brass text-ink font-mono text-sm uppercase tracking-widest2 hover:bg-brass-light transition-colors disabled:opacity-60"
            >
              {submitting ? "Confirming…" : "Confirm booking"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
