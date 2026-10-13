import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"LedgerLift — Recover marketplace revenue",description:"Find, file, and verify marketplace recovery claims with a complete audit trail."};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><body>{children}</body></html>}
