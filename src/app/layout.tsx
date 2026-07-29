import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppState';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'BidSense — UK Public Sector Tender Intelligence & Pricing Platform',
  description: 'Client-side-first pricing engine, service catalogue, and operational simulator for UK public sector bidding. Zero-capital, subcontractor-floor-protected, AI-displaced hours.',
  keywords: ['bid writing', 'public procurement', 'tender intelligence', 'pricing engine', 'UK government contracts', 'SME bidding', 'PSL partner'],
  authors: [{ name: 'Nyasha Lionel Ramhewa' }],
  creator: 'BidSense',
  publisher: 'BidSense',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://bidsense.app',
    title: 'BidSense — UK Public Sector Tender Intelligence',
    description: 'Client-side-first pricing engine with subcontractor floor protection',
    siteName: 'BidSense',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BidSense — UK Public Sector Tender Intelligence',
    description: 'Client-side-first pricing engine with subcontractor floor protection',
  },
  verification: {
    other: {
      'bid-ready': 'true',
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className={`${inter.variable} font-sans`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="theme-color" content="#0f172a" />
      </head>
      <body className="bg-slate-900 text-slate-100 antialiased min-h-screen">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}