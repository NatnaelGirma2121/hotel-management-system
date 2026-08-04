import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { HiMenu, HiX } from "react-icons/hi";
import { useAuth } from "../../context/AuthContext.jsx";

const links = [
  { to: "/hotels", label: "Hotels" },
  { to: "/rooms", label: "Rooms" },
  { to: "/restaurant", label: "Restaurant" },
  { to: "/gallery", label: "Gallery" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors ${
      isActive ? "text-brass" : "text-parchment/80 hover:text-parchment"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-ink/95 backdrop-blur border-b border-parchment/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 flex items-center justify-between h-20">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="font-display text-2xl text-parchment tracking-wide">
            Ostley <span className="text-brass">&amp;</span> Marsh
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm text-parchment/80 hover:text-parchment"
              >
                My account
              </Link>
              <button
                onClick={logout}
                className="text-sm px-4 py-2 border border-brass/60 text-brass hover:bg-brass hover:text-ink transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-parchment/80 hover:text-parchment">
                Log in
              </Link>
              <Link
                to="/register"
                className="text-sm px-4 py-2 bg-brass text-ink hover:bg-brass-light transition-colors"
              >
                Book a stay
              </Link>
            </>
          )}
        </div>

        <button
          className="lg:hidden text-parchment text-2xl"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <HiX /> : <HiMenu />}
        </button>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-parchment/10 bg-ink px-6 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-parchment/10 flex flex-col gap-3">
            {user ? (
              <>
                <Link to="/dashboard" className="text-sm text-parchment/80">
                  My account
                </Link>
                <button onClick={logout} className="text-sm text-brass text-left">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-parchment/80">
                  Log in
                </Link>
                <Link to="/register" className="text-sm text-brass">
                  Book a stay
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
