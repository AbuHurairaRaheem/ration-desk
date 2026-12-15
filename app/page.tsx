import Link from "next/link";

const features = [
  {
    href: "/families",
    step: "Feature 1",
    title: "Families",
    description: "Register families, check CNIC/phone/area, and see eligibility status.",
  },
  {
    href: "/stock",
    step: "Feature 2",
    title: "Stock",
    description: "Add ration items, view current stock, and see low-stock warnings.",
  },
  {
    href: "/distribution",
    step: "Feature 3",
    title: "Distribution day",
    description: "Give monthly ration to eligible families and issue a slip.",
  },
  {
    href: "/report",
    step: "Feature 4",
    title: "Monthly report",
    description: "See monthly totals by area, stock used, and download a CSV.",
  },
];

export default function Home() {
  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Welfare desk</p>
        <h1>Ration Desk</h1>
        <p>
          A simple desk app for registering families, managing ration stock, giving monthly
          ration, and viewing reports. Use the menu above or pick a feature below.
        </p>
      </div>

      <div className="home-grid">
        {features.map((feature) => (
          <Link key={feature.href} href={feature.href} className="home-card">
            <p className="step">{feature.step}</p>
            <h2>{feature.title}</h2>
            <p>{feature.description}</p>
          </Link>
        ))}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h2>Desk rules (quick)</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          CNICs are always shown masked. Only eligible families receive ration. A family can
          receive ration once per calendar month. Data is saved in this browser.
        </p>
      </div>
    </div>
  );
}
