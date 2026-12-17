const cols: [string, string[]][] = [
  ["Quick Links", ["Home", "Shop", "About", "Contact"]],
  ["Help", ["FAQ", "Shipping", "Returns", "Size Guide"]],
  ["Follow Us", ["Instagram", "X", "YouTube", "TikTok"]],
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-silver">
      {/* di HP: 3 kolom berdampingan supaya tidak memanjang */}
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-x-4 gap-y-8 px-6 py-10 md:grid-cols-4 md:gap-10 md:py-16">
        <div className="col-span-3 md:col-span-1">
          <p className="text-3xl font-extrabold tracking-tight md:text-4xl">mise</p>
          <p className="mt-2 text-sm text-slate">Wear Better. Live Bolder.</p>
        </div>
        {cols.map(([t, items]) => (
          <div key={t}>
            <h3 className="text-sm font-semibold md:text-base">{t}</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate md:mt-4 md:text-sm">{items.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-cool">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 whitespace-nowrap px-4 py-4 text-[10px] text-slate sm:px-6 sm:py-5 sm:text-xs">
          <p>© 2026 mise. All rights reserved.</p>
          <p>Privacy Policy | Terms of Service</p>
        </div>
      </div>
    </footer>
  );
}