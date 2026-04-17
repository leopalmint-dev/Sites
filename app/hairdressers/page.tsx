'use client';

import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import HairdresserCard from '@/components/HairdresserCard';

export default function HairdressersPage() {
  const [hairdressers, setHairdressers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = search ? `?city=${encodeURIComponent(search)}` : '';
    fetch(`/api/hairdressers${params}`)
      .then(r => r.json())
      .then(data => { setHairdressers(data); setLoading(false); });
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Nos coiffeurs à domicile</h1>
        <p className="text-gray-500">Des professionnels qualifiés qui se déplacent chez vous</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-8 flex gap-3 items-center shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par ville (ex: Paris, Lyon...)"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent text-sm"
          />
        </div>
        <button className="flex items-center gap-2 text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50">
          <SlidersHorizontal className="w-4 h-4" />
          Filtres
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
              <div className="flex gap-4 mb-4">
                <div className="w-14 h-14 bg-gray-200 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="h-3 bg-gray-200 rounded" />
                <div className="h-3 bg-gray-200 rounded w-5/6" />
              </div>
              <div className="h-10 bg-gray-200 rounded-xl" />
            </div>
          ))}
        </div>
      ) : hairdressers.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">✂️</div>
          <p className="text-gray-500 text-lg">Aucun coiffeur trouvé pour cette ville.</p>
          <button onClick={() => setSearch('')} className="mt-4 text-rose-600 hover:underline">
            Voir tous les coiffeurs
          </button>
        </div>
      ) : (
        <>
          <p className="text-gray-500 text-sm mb-6">{hairdressers.length} coiffeur{hairdressers.length > 1 ? 's' : ''} disponible{hairdressers.length > 1 ? 's' : ''}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {hairdressers.map(h => <HairdresserCard key={h.id} h={h} />)}
          </div>
        </>
      )}
    </div>
  );
}
