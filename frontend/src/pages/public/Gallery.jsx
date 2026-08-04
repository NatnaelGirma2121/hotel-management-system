const placeholders = Array.from({ length: 9 });

export default function Gallery() {
  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10 py-24">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        A look inside
      </p>
      <h1 className="font-display text-4xl mb-10">Gallery</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {placeholders.map((_, i) => (
          <div key={i} className="aspect-square bg-teal/10 flex items-center justify-center">
            <span className="font-mono text-xs text-teal/40">IMG {String(i + 1).padStart(2, "0")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
