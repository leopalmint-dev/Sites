'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, MapPin, Clock, Star, X, CheckCircle, Scissors } from 'lucide-react';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'En attente', color: 'bg-amber-100 text-amber-700' },
  confirmed: { label: 'Confirmé', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Annulé', color: 'bg-red-100 text-red-700' },
  completed: { label: 'Terminé', color: 'bg-blue-100 text-blue-700' },
};

export default function ClientDashboard() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [reviewAppt, setReviewAppt] = useState<any>(null);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.user || d.user.role !== 'client') {
        router.push('/auth/login');
        return;
      }
      setUser(d.user);
    });
    fetchAppointments();
  }, [router]);

  function fetchAppointments() {
    fetch('/api/appointments').then(r => r.json()).then(data => {
      setAppointments(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }

  async function cancelAppointment(id: number) {
    await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    fetchAppointments();
  }

  async function submitReview() {
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointment_id: reviewAppt.id, ...review }),
    });
    setReviewAppt(null);
    setReview({ rating: 5, comment: '' });
  }

  const upcoming = appointments.filter(a => ['pending', 'confirmed'].includes(a.status));
  const past = appointments.filter(a => ['completed', 'cancelled'].includes(a.status));

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes rendez-vous</h1>
          <p className="text-gray-500 text-sm mt-1">Bonjour {user?.name} !</p>
        </div>
        <Link
          href="/hairdressers"
          className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2.5 rounded-xl hover:bg-rose-700 transition-colors text-sm font-medium"
        >
          <Scissors className="w-4 h-4" />
          Nouveau RDV
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <div className="text-5xl mb-4">📅</div>
          <p className="text-gray-500 text-lg mb-4">Aucun rendez-vous pour le moment</p>
          <Link href="/hairdressers" className="text-rose-600 hover:underline font-medium">
            Trouver un coiffeur
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">À venir ({upcoming.length})</h2>
              <div className="space-y-3">
                {upcoming.map(appt => (
                  <AppointmentCard
                    key={appt.id}
                    appt={appt}
                    onCancel={() => cancelAppointment(appt.id)}
                    onReview={null}
                  />
                ))}
              </div>
            </section>
          )}

          {past.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Historique</h2>
              <div className="space-y-3">
                {past.map(appt => (
                  <AppointmentCard
                    key={appt.id}
                    appt={appt}
                    onCancel={null}
                    onReview={appt.status === 'completed' ? () => setReviewAppt(appt) : null}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Review modal */}
      {reviewAppt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Laisser un avis</h3>
              <button onClick={() => setReviewAppt(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <p className="text-sm text-gray-500 mb-4">{reviewAppt.hairdresser_name} – {reviewAppt.service_name}</p>
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setReview(r => ({ ...r, rating: s }))}>
                  <Star className={`w-8 h-8 ${s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={review.comment}
              onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none mb-4"
              rows={3}
              placeholder="Votre avis..."
            />
            <button
              onClick={submitReview}
              className="w-full bg-rose-600 text-white py-3 rounded-xl hover:bg-rose-700 font-medium"
            >
              Soumettre
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AppointmentCard({ appt, onCancel, onReview }: { appt: any; onCancel: (() => void) | null; onReview: (() => void) | null }) {
  const status = STATUS_LABELS[appt.status] || { label: appt.status, color: 'bg-gray-100 text-gray-600' };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="font-semibold text-gray-900">{appt.hairdresser_name}</div>
          <div className="text-sm text-gray-500">{appt.service_name} · {appt.duration_min} min · {appt.price}€</div>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
          {status.label}
        </span>
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          {new Date(appt.appointment_date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {appt.appointment_time}
        </div>
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          {appt.address}, {appt.postal_code} {appt.city}
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Annuler
          </button>
        )}
        {onReview && (
          <button
            onClick={onReview}
            className="flex items-center gap-1 text-sm text-amber-600 hover:text-amber-700 border border-amber-200 rounded-lg px-3 py-1.5 hover:bg-amber-50 transition-colors"
          >
            <Star className="w-3.5 h-3.5" />
            Laisser un avis
          </button>
        )}
        {appt.status === 'confirmed' && (
          <div className="flex items-center gap-1 text-sm text-emerald-600">
            <CheckCircle className="w-3.5 h-3.5" />
            Confirmé par le coiffeur
          </div>
        )}
      </div>
    </div>
  );
}
