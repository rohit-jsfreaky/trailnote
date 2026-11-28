import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../../fonts/FiraSans-Regular.ttf", weight: "400" },
    { path: "../../fonts/FiraSans-SemiBold.ttf", weight: "600" },
    { path: "../../fonts/FiraSans-Bold.ttf", weight: "700" },
  ],
  variable: "--font-fira",
});
const cond = localFont({ src: "../../fonts/FiraSansExtraCondensed-Bold.ttf", weight: "700", variable: "--font-fira-cond" });

export const metadata: Metadata = {
  title: "Trailnote · The trip plan you leave behind",
  description: "Drop in your route's GPX. Trailnote works out the distance, the climb, the timings and the time to raise the alarm, and makes the sheet for your car dashboard, the email for the person at home, and a route card. Built with Hyper Elements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${cond.variable}`}>
      <body>{children}</body>
    </html>
  );
}
