'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Clock, Phone, Check, X, Plus, Trash2, Save, Settings } from 'lucide-react';

const DAYS_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'En attente', color: 'bg-amber-100 text-amber-700' },
  confirmed: { label: 'Confirmé', color: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: 'Annulé', color: 'bg-red-100 text-red-700' },
  completed: { label: 'Terminé', color: 'bg-blue-100 text-blue-700' },
};

export default function HairdresserDashboard() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [tab, setTab] = useState<'agenda' | 'profile' | 'services' | 'availability'>('agenda');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [profileForm, setProfileForm] = useState({ bio: '', experience_years: 0, travel_radius_km: 20, base_price: 0, city: '' });
  const [services, setServices] = useState<any[]>([]);
  const [newService, setNewService] = useState({ name: '', duration_min: 60, price: 0 });
  const [availabilities, setAvailabilities] = useState<any[]>(
    DAYS_FR.map((_, i) => ({ day_of_week: i, enabled: i >= 1 && i <= 5, start_time: '09:00', end_time: '19:00' }))
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.user || d.user.role !== 'hairdresser') {
        router.push('/auth/login');
        return;
      }
      setUser(d.user);
    });
    fetchData();
  }, [router]);

  async function fetchData() {
    const [apptsRes, hairsRes] = await Promise.all([
      fetch('/api/appointments'),
      fetch('/api/auth/me').then(r => r.json()),
    ]);
    const apts = await apptsRes.json();
    setAppointments(Array.isArray(apts) ? apts : []);

    const me = await fetch('/api/auth/me').then(r => r.json());
    if (me.user) {
      const hairs = await fetch('/api/hairdressers').then(r => r.json());
      // find by matching name since we don't have direct id
      // fetch profile via appointments hairdresser_id if available
    }

    // Load own profile by fetching all and matching
    const allH = await fetch('/api/hairdressers').then(r => r.json());
    const hairs2 = await fetch('/api/auth/me').then(r => r.json());
    if (hairs2.user) {
      const myProfile = allH.find((h: any) => h.email === hairs2.user.email);
      if (myProfile) {
        setProfile(myProfile);
        setProfileForm({
          bio: myProfile.bio || '',
          experience_years: myProfile.experience_years || 0,
          travel_radius_km: myProfile.travel_radius_km || 20,
          base_price: myProfile.base_price || 0,
          city: myProfile.city || '',
        });
        setServices(myProfile.services || []);

        if (myProfile.availabilities?.length > 0) {
          setAvailabilities(
            DAYS_FR.map((_, i) => {
              const av = myProfile.availabilities.find((a: any) => a.day_of_week === i);
              return { day_of_week: i, enabled: !!av, start_time: av?.start_time || '09:00', end_time: av?.end_time || '19:00' };
            })
          );
        }
      }
    }
    setLoading(false);
  }

  async function updateProfile() {
    if (!profile) return;
    await fetch(`/api/hairdressers/${profile.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm),
    });
    showSaved();
  }

  async function addService() {
    if (!profile || !newService.name) return;
    const res = await fetch(`/api/hairdressers/${profile.id}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newService),
    });
    const svc = await res.json();
    setServices(s => [...s, svc]);
    setNewService({ name: '', duration_min: 60, price: 0 });
  }

  async function deleteService(serviceId: number) {
    if (!profile) return;
    await fetch(`/api/hairdressers/${profile.id}/services`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId }),
    });
    setServices(s => s.filter(x => x.id !== serviceId));
  }

  async function saveAvailability() {
    if (!profile) return;
    await fetch(`/api/hairdressers/${profile.id}/availability`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availabilities }),
    });
    showSaved();
  }

  async function updateStatus(id: number, status: string) {
    await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setAppointments(apts => apts.map(a => a.id === id ? { ...a, status } : a));
  }

  function showSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const pending = appointments.filter(a => a.status === 'pending');
  const upcoming = appointments.filter(a => a.status === 'confirmed');
  const past = appointments.filter(a => ['completed', 'cancelled'].includes(a.status));

  const tabs = [
    { key: 'agenda', label: 'Agenda' },
    { key: 'profile', label: 'Mon profil' },
    { key: 'services', label: 'Prestations' },
    { key: 'availability', label: 'Disponibilités' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-500 text-sm mt-1">Bonjour {user?.name} !</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl border border-emerald-200 text-sm">
            <Check className="w-4 h-4" />
            Sauvegardé !
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-amber-600">{pending.length}</div>
          <div className="text-sm text-gray-500">En attente</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-emerald-600">{upcoming.length}</div>
          <div className="text-sm text-gray-500">Confirmés</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
          <div className="text-2xl font-bold text-gray-700">{appointments.length}</div>
          <div className="text-sm text-gray-500">Total RDV</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Agenda */}
      {tab === 'agenda' && (
        <div className="space-y-6">
          {pending.length > 0 && (
            <section>
              <h2 className="font-semibold text-gray-900 mb-3">Demandes en attente ({pending.length})</h2>
              <div className="space-y-3">
                {pending.map(appt => (
                  <ApptCard key={appt.id} appt={appt} onConfirm={() => updateStatus(appt.id, 'confirmed')} onCancel={() => updateStatus(appt.id, 'cancelled')} onComplete={null} />
                ))}
              </div>
            </section>
          )}

          {upcoming.length > 0 && (
            <section>
              <h2 className="font-semibold text-gray-900 mb-3">RDV confirmés ({upcoming.length})</h2>
              <div className="space-y-3">
                {upcoming.map(appt => (
                  <ApptCard key={appt.id} appt={appt} onConfirm={null} onCancel={() => updateStatus(appt.id, 'cancelled')} onComplete={() => updateStatus(appt.id, 'completed')} />
                ))}
              </div>
            </section>
          )}

          {appointments.length === 0 && !loading && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-gray-500">Aucun rendez-vous pour le moment.</p>
            </div>
          )}

          {past.length > 0 && (
            <section>
              <h2 className="font-semibold text-gray-900 mb-3">Historique</h2>
              <div className="space-y-3">
                {past.slice(0, 5).map(appt => (
                  <ApptCard key={appt.id} appt={appt} onConfirm={null} onCancel={null} onComplete={null} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Tab: Profile */}
      {tab === 'profile' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Informations du profil
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
              <textarea
                value={profileForm.bio}
                onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none"
                rows={4}
                placeholder="Décrivez votre parcours, vos spécialités..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ville</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={e => setProfileForm(f => ({ ...f, city: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                  placeholder="Paris"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Années d&apos;expérience</label>
                <input
                  type="number"
                  min="0"
                  value={profileForm.experience_years}
                  onChange={e => setProfileForm(f => ({ ...f, experience_years: +e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Rayon de déplacement (km)</label>
                <input
                  type="number"
                  min="1"
                  value={profileForm.travel_radius_km}
                  onChange={e => setProfileForm(f => ({ ...f, travel_radius_km: +e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Prix de base (€)</label>
                <input
                  type="number"
                  min="0"
                  value={profileForm.base_price}
                  onChange={e => setProfileForm(f => ({ ...f, base_price: +e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
            </div>
            <button onClick={updateProfile} className="flex items-center gap-2 bg-rose-600 text-white px-6 py-3 rounded-xl hover:bg-rose-700 transition-colors font-medium">
              <Save className="w-4 h-4" />
              Sauvegarder
            </button>
          </div>
        </div>
      )}

      {/* Tab: Services */}
      {tab === 'services' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-6">Mes prestations</h2>
          <div className="space-y-2 mb-6">
            {services.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50">
                <div>
                  <span className="font-medium text-gray-900">{s.name}</span>
                  <span className="text-gray-500 text-sm ml-3">{s.duration_min} min · {s.price}€</span>
                </div>
                <button onClick={() => deleteService(s.id)} className="text-red-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-medium text-gray-900 mb-4">Ajouter une prestation</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-3 sm:col-span-1">
                <input
                  type="text"
                  placeholder="Nom (ex: Coupe femme)"
                  value={newService.name}
                  onChange={e => setNewService(s => ({ ...s, name: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="Durée (min)"
                  value={newService.duration_min}
                  onChange={e => setNewService(s => ({ ...s, duration_min: +e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="Prix (€)"
                  value={newService.price}
                  onChange={e => setNewService(s => ({ ...s, price: +e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
            </div>
            <button
              onClick={addService}
              disabled={!newService.name}
              className="mt-3 flex items-center gap-2 bg-rose-600 text-white px-4 py-2.5 rounded-xl hover:bg-rose-700 transition-colors text-sm font-medium disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
              Ajouter
            </button>
          </div>
        </div>
      )}

      {/* Tab: Availability */}
      {tab === 'availability' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-6">Mes disponibilités</h2>
          <div className="space-y-3">
            {availabilities.map((av, i) => (
              <div key={i} className={`flex items-center gap-4 p-3 rounded-xl border ${av.enabled ? 'border-rose-200 bg-rose-50' : 'border-gray-100'}`}>
                <input
                  type="checkbox"
                  checked={av.enabled}
                  onChange={e => setAvailabilities(avs => avs.map((a, j) => j === i ? { ...a, enabled: e.target.checked } : a))}
                  className="w-4 h-4 accent-rose-600"
                />
                <span className="w-24 font-medium text-gray-700 text-sm">{DAYS_FR[av.day_of_week]}</span>
                {av.enabled ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="time"
                      value={av.start_time}
                      onChange={e => setAvailabilities(avs => avs.map((a, j) => j === i ? { ...a, start_time: e.target.value } : a))}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                    />
                    <span className="text-gray-400">–</span>
                    <input
                      type="time"
                      value={av.end_time}
                      onChange={e => setAvailabilities(avs => avs.map((a, j) => j === i ? { ...a, end_time: e.target.value } : a))}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                    />
                  </div>
                ) : (
                  <span className="text-gray-400 text-sm">Indisponible</span>
                )}
              </div>
            ))}
          </div>
          <button onClick={saveAvailability} className="mt-6 flex items-center gap-2 bg-rose-600 text-white px-6 py-3 rounded-xl hover:bg-rose-700 transition-colors font-medium">
            <Save className="w-4 h-4" />
            Sauvegarder
          </button>
        </div>
      )}
    </div>
  );
}

function ApptCard({ appt, onConfirm, onCancel, onComplete }: {
  appt: any;
  onConfirm: (() => void) | null;
  onCancel: (() => void) | null;
  onComplete: (() => void) | null;
}) {
  const status = STATUS_LABELS[appt.status] || { label: appt.status, color: 'bg-gray-100 text-gray-600' };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="font-semibold text-gray-900">{appt.client_name}</div>
          <div className="text-sm text-gray-500">{appt.service_name} · {appt.duration_min} min · {appt.price}€</div>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
          {status.label}
        </span>
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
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
        {appt.client_phone && (
          <div className="flex items-center gap-1">
            <Phone className="w-4 h-4" />
            {appt.client_phone}
          </div>
        )}
      </div>
      {appt.notes && (
        <p className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2 mb-3">📝 {appt.notes}</p>
      )}
      <div className="flex gap-2">
        {onConfirm && (
          <button onClick={onConfirm} className="flex items-center gap-1 text-sm text-emerald-600 border border-emerald-200 rounded-lg px-3 py-1.5 hover:bg-emerald-50 transition-colors">
            <Check className="w-3.5 h-3.5" />
            Confirmer
          </button>
        )}
        {onComplete && (
          <button onClick={onComplete} className="flex items-center gap-1 text-sm text-blue-600 border border-blue-200 rounded-lg px-3 py-1.5 hover:bg-blue-50 transition-colors">
            <Check className="w-3.5 h-3.5" />
            Marquer terminé
          </button>
        )}
        {onCancel && (
          <button onClick={onCancel} className="flex items-center gap-1 text-sm text-red-500 border border-red-200 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors">
            <X className="w-3.5 h-3.5" />
            Annuler
          </button>
        )}
      </div>
    </div>
  );
}
