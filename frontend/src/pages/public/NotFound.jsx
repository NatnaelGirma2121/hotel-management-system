import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <p className="font-mono text-brass text-sm mb-4">Room not found</p>
      <h1 className="font-display text-6xl mb-6">404</h1>
      <p className="text-ink/60 mb-8 max-w-sm">
        That page checked out. Let's get you back to the lobby.
      </p>
      <Link
        to="/"
        className="bg-ink text-parchment py-3 px-6 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors"
      >
        Back to home
      </Link>
    </div>
  );
}
