import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CoiffureDomicile – Coiffeurs à domicile',
  description: 'Prenez rendez-vous avec des coiffeurs professionnels qui se déplacent chez vous.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${geist.className} bg-gray-50 min-h-screen`}>
        <Navbar />
        <main>{children}</main>
        <footer className="mt-20 border-t border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-400 text-sm">
            © 2024 CoiffureDomicile · Tous droits réservés
          </div>
        </footer>
      </body>
    </html>
  );
}
