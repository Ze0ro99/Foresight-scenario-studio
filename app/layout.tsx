import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Foresight Scenario Studio", description: "Evidence-led ideas, historical context and scenario design" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
