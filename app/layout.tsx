import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "./components/Nav";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk in Karachi",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <Nav />
          <main className="main">{children}</main>
          <footer className="footer">
            <p>Ration Desk — made-up data only. Never use real CNICs or phone numbers.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
