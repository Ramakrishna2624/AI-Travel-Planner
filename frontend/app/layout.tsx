import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../hooks/useAuth';
import { ToastProvider } from '../components/Toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RoamAI - Premium AI Travel Planner',
  description: 'Plan your next dream vacation in seconds with advanced AI. Custom day-by-day itineraries, smart hotel recommendations, packing checklists, and budget estimators.',
  keywords: ['AI travel planner', 'itinerary generator', 'travel planning', 'custom vacation', 'smart trip planner'],
  authors: [{ name: 'RoamAI Team' }],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} h-full`}>
      <body className="font-sans antialiased bg-[#F8FAFC] text-slate-800 min-h-screen flex flex-col">
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            {/* Main content wrapper with top margin for sticky navbar */}
            <main className="flex-grow pt-16 flex flex-col">
              {children}
            </main>
            <Footer />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
