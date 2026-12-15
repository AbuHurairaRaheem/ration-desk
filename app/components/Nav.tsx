import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
];

export function Nav() {
  return (
    <header className="site-header">
      <div className="brand">
        <div className="brand-mark">RD</div>
        <div>
          <p className="brand-name">Ration Desk</p>
          <p className="brand-sub">Welfare desk, Karachi</p>
        </div>
      </div>
      <nav className="nav" aria-label="Main navigation">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="nav-link">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
