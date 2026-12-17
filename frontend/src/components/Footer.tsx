const cols: [string, string[]][] = [
  ["Quick Links", ["Home", "Shop", "About", "Contact"]],
  ["Help", ["FAQ", "Shipping", "Returns", "Size Guide"]],
  ["Follow Us", ["Instagram", "X", "YouTube", "TikTok"]],
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-silver">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div>
          <p className="text-4xl font-extrabold tracking-tight">mise</p>
          <p className="mt-2 text-sm text-slate">Wear Better. Live Bolder.</p>
        </div>
        {cols.map(([t, items]) => (
          <div key={t}>
            <h3 className="font-semibold">{t}</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate">{items.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-cool">
        <div className="mx-auto flex max-w-7xl justify-between px-6 py-5 text-xs text-slate">
          <p>© 2026 mise. All rights reserved.</p>
          <p>Privacy Policy | Terms of Service</p>
        </div>
      </div>
    </footer>
  );
}