import type { Metadata } from 'next';
import './globals.css';
import { CyberBackground } from '@/components/cyber/CyberBackground';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { AuthProvider } from '@/hooks/useAuth';

export const metadata: Metadata = {
  title: {
    default: 'CyberShield AI — Detect Smarter. Browse Safer. Stay Protected.',
    template: '%s | CyberShield AI',
  },
  description:
    'Enterprise AI-powered cybersecurity intelligence platform to detect suspicious links, uncover phishing attempts, inspect domains, and analyze digital threats.',
  keywords: [
    'cybersecurity',
    'phishing detector',
    'URL scanner',
    'threat intelligence',
    'scam detection',
    'domain inspector',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-[#050914] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <AuthProvider>
          <CyberBackground />
          <Navbar />
          <main className="relative z-10 flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
