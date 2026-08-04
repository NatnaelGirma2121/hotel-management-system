import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import RoomTag from "../../components/ui/RoomTag.jsx";
import { hotelsApi } from "../../services/hotels.api.js";
import { roomsApi } from "../../services/rooms.api.js";

const faqs = [
  {
    q: "What time is check-in and check-out?",
    a: "Check-in from 3pm, check-out by 11am. Early arrivals can leave luggage at the front desk and use the property from the moment they arrive.",
  },
  {
    q: "Can I change my dates after booking?",
    a: "Yes — from My Bookings, up to 48 hours before check-in, subject to availability at the new dates.",
  },
  {
    q: "Do you take walk-ins?",
    a: "Where a room is free, yes. We'd still recommend booking ahead, especially on weekends.",
  },
];

export default function Home() {
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);
  const [search, setSearch] = useState({ city: "", checkIn: "", checkOut: "" });

  useEffect(() => {
    hotelsApi.list({ limit: 3 }).then((res) => setHotels(res.data)).catch(() => {});
    roomsApi.list({ limit: 4 }).then((res) => setRooms(res.data)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(search).toString();
    window.location.href = `/rooms?${params}`;
  };

  return (
    <div>
      {/* ---------------------------------------------------------------- */}
      {/* Hero */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative bg-ink text-parchment overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 pt-24 pb-32 relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-mono text-xs uppercase tracking-widest2 text-brass mb-6"
          >
            Est. 1948 &middot; Six cities &middot; One front desk philosophy
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-5xl md:text-7xl leading-[1.05] max-w-3xl"
          >
            Stay somewhere that remembers your name.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-xl text-parchment/70 text-lg"
          >
            No app-only check-in, no call centre. Just a real desk, a real key,
            and a room held for you the moment you book it.
          </motion.p>
        </div>

        {/* subtle brass horizon line, evokes a hotel signage rail */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brass/60 to-transparent" />
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Search widget — styled like a reception ledger card, pulled up
          over the hero/body seam */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-5xl px-6 lg:px-10 -mt-14 relative z-20">
        <form
          onSubmit={handleSearch}
          className="bg-parchment border border-ink/10 shadow-xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        >
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-mono text-[11px] uppercase tracking-widest2 text-ink/50">
              City or hotel
            </span>
            <input
              value={search.city}
              onChange={(e) => setSearch((s) => ({ ...s, city: e.target.value }))}
              placeholder="e.g. Lisbon"
              className="border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-widest2 text-ink/50">
              Check in
            </span>
            <input
              type="date"
              value={search.checkIn}
              onChange={(e) => setSearch((s) => ({ ...s, checkIn: e.target.value }))}
              className="border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-widest2 text-ink/50">
              Check out
            </span>
            <input
              type="date"
              value={search.checkOut}
              onChange={(e) => setSearch((s) => ({ ...s, checkOut: e.target.value }))}
              className="border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
          </label>
          <button
            type="submit"
            className="md:col-span-4 mt-2 bg-ink text-parchment py-3 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors"
          >
            Search rooms
          </button>
        </form>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Featured hotels */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
              Featured properties
            </p>
            <h2 className="font-display text-3xl md:text-4xl">Where to stay</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {hotels.length > 0
            ? hotels.map((h) => (
                <RoomTag
                  key={h.id}
                  to={`/hotels/${h.id}`}
                  image={h.images?.[0]?.url}
                  eyebrow={h.city}
                  title={h.name}
                  meta={`${h._count?.rooms ?? 0} rooms`}
                />
              ))
            : [1, 2, 3].map((i) => (
                <div key={i} className="tag-card p-5 animate-pulse">
                  <div className="aspect-[4/3] bg-teal/10 mb-4" />
                  <div className="h-4 bg-ink/10 w-2/3 mb-2" />
                  <div className="h-3 bg-ink/10 w-1/3" />
                </div>
              ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Popular rooms */}
      {/* ---------------------------------------------------------------- */}
      <section className="bg-teal/5 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
                Popular this month
              </p>
              <h2 className="font-display text-3xl md:text-4xl">Rooms guests keep booking</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {rooms.length > 0
              ? rooms.map((r) => (
                  <RoomTag
                    key={r.id}
                    to={`/rooms/${r.id}`}
                    image={r.images?.[0]?.url}
                    eyebrow={r.roomType}
                    title={`${r.hotel?.name ?? "Room"} · ${r.roomNumber}`}
                    meta={`Sleeps ${r.capacity}`}
                    price={r.pricePerNight}
                  />
                ))
              : [1, 2, 3, 4].map((i) => (
                  <div key={i} className="tag-card p-5 animate-pulse">
                    <div className="aspect-[4/3] bg-teal/10 mb-4" />
                    <div className="h-4 bg-ink/10 w-2/3 mb-2" />
                    <div className="h-3 bg-ink/10 w-1/3" />
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Services / facilities */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-6 lg:px-10 py-24">
        <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
          What's included
        </p>
        <h2 className="font-display text-3xl md:text-4xl mb-12">
          Every stay, without upselling
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            {
              title: "Restaurant & bar",
              copy: "A kitchen open past midnight, and a bar that knows what you drink by your second night.",
            },
            {
              title: "24-hour front desk",
              copy: "A person, not a kiosk. Ask for a late check-out, a spare pillow, or a table recommendation.",
            },
            {
              title: "Free cancellation",
              copy: "Up to 48 hours before check-in on every standard rate, no fine print.",
            },
          ].map((s) => (
            <div key={s.title} className="border-t border-ink/15 pt-5">
              <h3 className="font-display text-xl mb-2">{s.title}</h3>
              <p className="text-ink/60 text-sm leading-relaxed">{s.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Testimonials */}
      {/* ---------------------------------------------------------------- */}
      <section className="bg-ink text-parchment py-24">
        <div className="mx-auto max-w-4xl px-6 lg:px-10 text-center">
          <p className="font-mono text-xs uppercase tracking-widest2 text-brass mb-6">
            From the guest book
          </p>
          <p className="font-display text-2xl md:text-3xl leading-relaxed">
            "I've stayed in a lot of hotels for work. This is the only one
            where the person at the desk remembered my name on the second
            visit — not the app, the person."
          </p>
          <p className="mt-6 text-parchment/50 text-sm font-mono">— M. Okafor, repeat guest</p>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* FAQ */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-3xl px-6 lg:px-10 py-24">
        <h2 className="font-display text-3xl md:text-4xl mb-10 text-center">Before you book</h2>
        <div className="divide-y divide-ink/10 border-t border-b border-ink/10">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full text-left py-5 flex items-center justify-between gap-4"
                aria-expanded={openFaq === i}
              >
                <span className="font-display text-lg">{f.q}</span>
                <span className="font-mono text-brass shrink-0">{openFaq === i ? "−" : "+"}</span>
              </button>
              {openFaq === i && (
                <p className="pb-5 text-ink/60 text-sm leading-relaxed">{f.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
