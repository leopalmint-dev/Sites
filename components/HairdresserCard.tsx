import Link from 'next/link';
import { MapPin, Clock, Euro, ChevronRight } from 'lucide-react';
import StarRating from './StarRating';

interface Service {
  id: number;
  name: string;
  duration_min: number;
  price: number;
}

interface Hairdresser {
  id: number;
  name: string;
  city: string;
  bio: string;
  experience_years: number;
  travel_radius_km: number;
  base_price: number;
  rating: number;
  rating_count: number;
  services: Service[];
}

export default function HairdresserCard({ h }: { h: Hairdresser }) {
  const initials = h.name.split(' ').map(n => n[0]).join('').toUpperCase();
  const colors = ['bg-rose-100 text-rose-700', 'bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700', 'bg-emerald-100 text-emerald-700'];
  const color = colors[h.id % colors.length];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0 ${color}`}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-lg">{h.name}</h3>
            <div className="flex items-center gap-1 text-gray-500 text-sm mt-0.5">
              <MapPin className="w-3.5 h-3.5" />
              {h.city} · {h.travel_radius_km} km
            </div>
            <div className="mt-1">
              <StarRating rating={h.rating} count={h.rating_count} />
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{h.bio}</p>

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {h.experience_years} ans d&apos;exp.
          </div>
          <div className="flex items-center gap-1">
            <Euro className="w-4 h-4" />
            À partir de {h.base_price}€
          </div>
        </div>

        {h.services.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {h.services.slice(0, 3).map(s => (
              <span key={s.id} className="text-xs bg-gray-50 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
                {s.name}
              </span>
            ))}
            {h.services.length > 3 && (
              <span className="text-xs text-gray-400">+{h.services.length - 3}</span>
            )}
          </div>
        )}

        <Link
          href={`/booking/${h.id}`}
          className="flex items-center justify-center gap-2 w-full bg-rose-600 text-white py-2.5 rounded-xl hover:bg-rose-700 transition-colors font-medium text-sm"
        >
          Prendre rendez-vous
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
