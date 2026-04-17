'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MapPin, Clock, Euro, ChevronLeft, CheckCircle } from 'lucide-react';
import StarRating from '@/components/StarRating';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

function generateSlots(start: string, end: string, durationMin: number): string[] {
  const slots: string[] = [];
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let cur = sh * 60 + sm;
  const endMin = eh * 60 + em;
  while (cur + durationMin <= endMin) {
    const h = Math.floor(cur / 60).toString().padStart(2, '0');
    const m = (cur % 60).toString().padStart(2, '0');
    slots.push(`${h}:${m}`);
    cur += 30;
  }
  return slots;
}

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [hairdresser, setHairdresser] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [step, setStep] = useState<'service' | 'datetime' | 'address' | 'confirm' | 'done'>('service');

  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [address, setAddress] = useState({ street: '', city: '', postal_code: '', notes: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/hairdressers/${id}`).then(r => r.json()).then(setHairdresser);
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user));
  }, [id]);

  const availableDays = hairdresser?.availabilities?.map((a: any) => a.day_of_week) || [];

  function getNext14Days() {
    const days = [];
    const today = new Date();
    for (let i = 1; i <= 21; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      if (availableDays.includes(d.getDay())) {
        days.push(d);
      }
      if (days.length >= 14) break;
    }
    return days;
  }

  function getAvailability(date: Date) {
    return hairdresser?.availabilities?.find((a: any) => a.day_of_week === date.getDay());
  }

  async function handleBook() {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    setLoading(true);
    setError('');

    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hairdresser_id: hairdresser.id,
        service_id: selectedService.id,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        address: address.street,
        city: address.city,
        postal_code: address.postal_code,
        notes: address.notes,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }
    setStep('done');
  }

  if (!hairdresser) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto" />
        </div>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-2xl p-10 border border-gray-100 shadow-sm">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Rendez-vous confirmé !</h1>
          <p className="text-gray-500 mb-2">
            Votre RDV avec <strong>{hairdresser.name}</strong> a été enregistré.
          </p>
          <p className="text-gray-500 mb-8">
            {new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à {selectedTime}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/dashboard/client" className="bg-rose-600 text-white px-6 py-3 rounded-xl hover:bg-rose-700 transition-colors font-medium">
              Voir mes rendez-vous
            </Link>
            <Link href="/hairdressers" className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition-colors font-medium">
              Retour aux coiffeurs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const initials = hairdresser.name.split(' ').map((n: string) => n[0]).join('').toUpperCase();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/hairdressers" className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ChevronLeft className="w-4 h-4" />
        Retour aux coiffeurs
      </Link>

      {/* Hairdresser info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-rose-100 text-rose-700 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{hairdresser.name}</h1>
            <div className="flex items-center gap-1 text-gray-500 text-sm">
              <MapPin className="w-3.5 h-3.5" />
              {hairdresser.city} · Rayon {hairdresser.travel_radius_km} km
            </div>
            <StarRating rating={hairdresser.rating} count={hairdresser.rating_count} />
          </div>
        </div>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2 mb-8">
        {(['service', 'datetime', 'address', 'confirm'] as const).map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${
              step === s ? 'bg-rose-600 text-white' :
              ['service', 'datetime', 'address', 'confirm'].indexOf(step) > i ? 'bg-emerald-500 text-white' :
              'bg-gray-200 text-gray-500'
            }`}>
              {['service', 'datetime', 'address', 'confirm'].indexOf(step) > i ? '✓' : i + 1}
            </div>
            {i < 3 && <div className={`flex-1 h-0.5 ${['service', 'datetime', 'address', 'confirm'].indexOf(step) > i ? 'bg-emerald-500' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {/* Step: Service */}
      {step === 'service' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Choisissez votre prestation</h2>
          <div className="space-y-3">
            {hairdresser.services.map((s: any) => (
              <button
                key={s.id}
                onClick={() => { setSelectedService(s); setStep('datetime'); }}
                className="w-full flex items-center justify-between p-4 rounded-xl border-2 border-gray-200 hover:border-rose-400 hover:bg-rose-50 transition-colors text-left"
              >
                <div>
                  <div className="font-medium text-gray-900">{s.name}</div>
                  <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{s.duration_min} min</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-rose-600 font-semibold text-lg">
                  <Euro className="w-4 h-4" />{s.price}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step: Date & Time */}
      {step === 'datetime' && selectedService && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Choisissez une date et un horaire</h2>
          <p className="text-sm text-gray-500 mb-6">{selectedService.name} · {selectedService.duration_min} min · {selectedService.price}€</p>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
            {getNext14Days().map(d => {
              const dateStr = d.toISOString().split('T')[0];
              return (
                <button
                  key={dateStr}
                  onClick={() => { setSelectedDate(dateStr); setSelectedTime(''); }}
                  className={`p-2 rounded-xl text-center transition-colors border-2 ${
                    selectedDate === dateStr ? 'border-rose-500 bg-rose-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xs text-gray-500">{DAYS[d.getDay()]}</div>
                  <div className="font-semibold text-sm">{d.getDate()}</div>
                  <div className="text-xs text-gray-400">{d.toLocaleDateString('fr-FR', { month: 'short' })}</div>
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Créneaux disponibles</p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {generateSlots(
                  getAvailability(new Date(selectedDate + 'T12:00'))?.start_time || '09:00',
                  getAvailability(new Date(selectedDate + 'T12:00'))?.end_time || '19:00',
                  selectedService.duration_min
                ).map(slot => (
                  <button
                    key={slot}
                    onClick={() => setSelectedTime(slot)}
                    className={`py-2 rounded-lg text-sm font-medium transition-colors border-2 ${
                      selectedTime === slot ? 'border-rose-500 bg-rose-600 text-white' : 'border-gray-200 hover:border-rose-300'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button onClick={() => setStep('service')} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              Retour
            </button>
            <button
              onClick={() => setStep('address')}
              disabled={!selectedDate || !selectedTime}
              className="flex-1 py-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continuer
            </button>
          </div>
        </div>
      )}

      {/* Step: Address */}
      {step === 'address' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Votre adresse</h2>
          <p className="text-sm text-gray-500 mb-6">Où souhaitez-vous être coiffé(e) ?</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Adresse</label>
              <input
                type="text"
                required
                value={address.street}
                onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                placeholder="12 rue de la Paix"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ville</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                  placeholder="Paris"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Code postal</label>
                <input
                  type="text"
                  required
                  value={address.postal_code}
                  onChange={e => setAddress(a => ({ ...a, postal_code: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                  placeholder="75001"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (optionnel)</label>
              <textarea
                value={address.notes}
                onChange={e => setAddress(a => ({ ...a, notes: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none"
                rows={3}
                placeholder="Digicode, étage, instructions particulières..."
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={() => setStep('datetime')} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              Retour
            </button>
            <button
              onClick={() => setStep('confirm')}
              disabled={!address.street || !address.city || !address.postal_code}
              className="flex-1 py-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continuer
            </button>
          </div>
        </div>
      )}

      {/* Step: Confirm */}
      {step === 'confirm' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Récapitulatif de votre rendez-vous</h2>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-500">Coiffeur</span>
              <span className="font-medium">{hairdresser.name}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-500">Prestation</span>
              <span className="font-medium">{selectedService?.name}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-500">Date</span>
              <span className="font-medium">
                {new Date(selectedDate + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-500">Heure</span>
              <span className="font-medium">{selectedTime}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-500">Durée</span>
              <span className="font-medium">{selectedService?.duration_min} min</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-500">Adresse</span>
              <span className="font-medium text-right">{address.street}, {address.postal_code} {address.city}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-900 font-semibold text-lg">Total</span>
              <span className="font-bold text-rose-600 text-xl">{selectedService?.price}€</span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-xl border border-red-200 mb-4">
              {error}
            </div>
          )}

          {!user && (
            <div className="bg-amber-50 text-amber-700 text-sm px-4 py-3 rounded-xl border border-amber-200 mb-4">
              Vous devez être connecté pour confirmer votre réservation.
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep('address')} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
              Retour
            </button>
            <button
              onClick={handleBook}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-colors font-medium disabled:opacity-50"
            >
              {!user ? 'Se connecter pour confirmer' : loading ? 'Réservation...' : 'Confirmer le RDV'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
