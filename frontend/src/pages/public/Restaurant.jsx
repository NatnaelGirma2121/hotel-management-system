const menu = [
  { name: "Charred octopus, white bean, lemon", price: 24 },
  { name: "Duck breast, burnt honey, chicory", price: 32 },
  { name: "Wild mushroom risotto", price: 22 },
  { name: "Brown butter tart, sea salt", price: 12 },
];

export default function Restaurant() {
  return (
    <div className="mx-auto max-w-4xl px-6 lg:px-10 py-24">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Open to guests and walk-ins
      </p>
      <h1 className="font-display text-4xl mb-4">The Marsh Room</h1>
      <p className="text-ink/60 mb-12 max-w-xl">
        Dinner from 6pm, bar until midnight. A short, seasonal menu that
        changes with what came in that morning.
      </p>

      <div className="divide-y divide-ink/10 border-t border-b border-ink/10">
        {menu.map((item) => (
          <div key={item.name} className="flex items-baseline justify-between py-4">
            <span className="font-display text-lg">{item.name}</span>
            <span className="font-mono text-teal">${item.price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
