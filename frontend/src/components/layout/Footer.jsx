import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-ink text-parchment/70 border-t border-parchment/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <span className="font-display text-xl text-parchment">
            Ostley <span className="text-brass">&amp;</span> Marsh
          </span>
          <p className="mt-3 text-sm leading-relaxed max-w-xs">
            A small collection of city and coastal hotels, run the way a good
            front desk always has been — in person, and on time.
          </p>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest2 text-brass mb-4">
            Explore
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/hotels" className="hover:text-parchment">Hotels</Link></li>
            <li><Link to="/rooms" className="hover:text-parchment">Rooms</Link></li>
            <li><Link to="/restaurant" className="hover:text-parchment">Restaurant</Link></li>
            <li><Link to="/gallery" className="hover:text-parchment">Gallery</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest2 text-brass mb-4">
            Company
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-parchment">About</Link></li>
            <li><Link to="/contact" className="hover:text-parchment">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest2 text-brass mb-4">
            Newsletter
          </h3>
          <p className="text-sm mb-3">Fair-weather notices, no spam.</p>
          <form className="flex" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="you@email.com"
              className="bg-transparent border border-parchment/20 px-3 py-2 text-sm flex-1 focus:border-brass outline-none"
              aria-label="Email address"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-brass text-ink text-sm hover:bg-brass-light transition-colors"
            >
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-parchment/10 py-6 text-center text-xs font-mono text-parchment/40">
        &copy; {new Date().getFullYear()} Ostley &amp; Marsh Hotels
      </div>
    </footer>
  );
}
