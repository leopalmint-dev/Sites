'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Scissors, Menu, X, User, LogOut, Calendar } from 'lucide-react';

interface UserInfo {
  userId: number;
  email: string;
  role: 'client' | 'hairdresser';
  name: string;
}

export default function Navbar() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user));
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2 text-rose-600 font-bold text-xl">
            <Scissors className="w-6 h-6" />
            CoiffureDomicile
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/hairdressers" className="text-gray-600 hover:text-rose-600 transition-colors">
              Nos coiffeurs
            </Link>
            {user ? (
              <>
                <Link
                  href={user.role === 'client' ? '/dashboard/client' : '/dashboard/hairdresser'}
                  className="flex items-center gap-1 text-gray-600 hover:text-rose-600 transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  {user.role === 'client' ? 'Mes RDV' : 'Mon agenda'}
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {user.name}
                  </span>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1 text-gray-500 hover:text-rose-600 transition-colors text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Déconnexion
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="text-gray-600 hover:text-rose-600 transition-colors">
                  Connexion
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-rose-600 text-white px-4 py-2 rounded-full hover:bg-rose-700 transition-colors text-sm font-medium"
                >
                  S&apos;inscrire
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden text-gray-600"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 px-4 py-4 space-y-3 bg-white">
          <Link href="/hairdressers" className="block text-gray-600" onClick={() => setMenuOpen(false)}>
            Nos coiffeurs
          </Link>
          {user ? (
            <>
              <Link
                href={user.role === 'client' ? '/dashboard/client' : '/dashboard/hairdresser'}
                className="block text-gray-600"
                onClick={() => setMenuOpen(false)}
              >
                {user.role === 'client' ? 'Mes rendez-vous' : 'Mon agenda'}
              </Link>
              <button onClick={logout} className="block text-rose-600 text-left w-full">
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="block text-gray-600" onClick={() => setMenuOpen(false)}>
                Connexion
              </Link>
              <Link href="/auth/register" className="block text-rose-600 font-medium" onClick={() => setMenuOpen(false)}>
                S&apos;inscrire
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
