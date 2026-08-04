import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function DashboardOverview() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-4xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        My account
      </p>
      <h1 className="font-display text-4xl mb-2">
        Welcome back, {user?.firstName}.
      </h1>
      <p className="text-ink/60 mb-8">
        Payment history, wishlist, and reviews land here as those modules
        are built. Bookings are ready now.
      </p>
      <Link
        to="/dashboard/bookings"
        className="inline-block py-3 px-6 bg-ink text-parchment font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors"
      >
        View my bookings
      </Link>
    </div>
  );
}
