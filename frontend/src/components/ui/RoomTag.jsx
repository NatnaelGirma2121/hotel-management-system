import { Link } from "react-router-dom";

/**
 * The recurring visual signature of the site: a die-cut "luggage tag" card
 * (see .tag-card in styles/index.css). Used for both hotels and rooms so
 * the motif reads as a system, not a one-off decoration.
 */
export default function RoomTag({ to, image, eyebrow, title, meta, price, priceUnit = "night" }) {
  return (
    <Link to={to} className="tag-card block p-5 group hover:-translate-y-0.5 transition-transform">
      <div className="overflow-hidden mb-4 aspect-[4/3] bg-teal/10">
        {image ? (
          <img
            src={image}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-teal/40 font-mono text-xs">
            NO IMAGE
          </div>
        )}
      </div>
      {eyebrow && (
        <p className="font-mono text-[11px] uppercase tracking-widest2 text-brass-dark mb-1">
          {eyebrow}
        </p>
      )}
      <h3 className="font-display text-xl text-ink leading-snug mb-1">{title}</h3>
      {meta && <p className="text-sm text-ink/60 mb-3">{meta}</p>}
      {price != null && (
        <p className="font-mono text-sm text-teal">
          <span className="text-base font-medium">${price}</span> / {priceUnit}
        </p>
      )}
    </Link>
  );
}
