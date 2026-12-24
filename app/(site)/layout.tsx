import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "./client-layout";
import { SanityLive } from "@/sanity/lib/live"

const defaultTitle = 'Jacob Byers | Full-Stack Developer & Technical Partner'
const defaultDescription =
  'Jacob Byers is the technical partner for B2B marketing teams, building and running their website, analytics, CRM, and email on Next.js and Sanity.'

// Fallbacks only: each page builds its own metadata from Sanity and sets its
// own canonical URL.
export const metadata: Metadata = {
  metadataBase: new URL('https://www.jacobbyers.me/'),
  title: defaultTitle,
  description: defaultDescription,
  openGraph: {
    type: 'website',
    siteName: 'Jacob Byers',
    locale: 'en_US',
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ClientLayout>
          {children}
        </ClientLayout>
        <SanityLive />
      </body>
    </html>
  );
}