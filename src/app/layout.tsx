import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Commodity Intelligence Dashboard",
  description:
    "Market-intelligence dashboard for food-industry sourcing consultants: market conditions, harvest & yield, forward price projections, and a live publications feed by commodity and growing region.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
