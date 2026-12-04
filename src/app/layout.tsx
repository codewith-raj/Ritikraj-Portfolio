import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ritik Raj · A Developer’s Odyssey",
  description: "Explore Ritik Raj’s software, blockchain and AI projects, internships, and experience at Manipal University Jaipur.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
