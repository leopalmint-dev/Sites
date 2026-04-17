import Link from 'next/link';
import { Scissors, MapPin, Clock, Shield, Star, ChevronRight, Sparkles } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: <MapPin className="w-6 h-6 text-rose-600" />,
      title: 'À domicile',
      desc: 'Votre coiffeur se déplace directement chez vous, à l\'adresse de votre choix.',
    },
    {
      icon: <Clock className="w-6 h-6 text-rose-600" />,
      title: 'Réservation simple',
      desc: 'Choisissez votre coiffeur, votre service et votre créneau en quelques clics.',
    },
    {
      icon: <Shield className="w-6 h-6 text-rose-600" />,
      title: 'Professionnels vérifiés',
      desc: 'Tous nos coiffeurs sont des professionnels qualifiés et assurés.',
    },
    {
      icon: <Star className="w-6 h-6 text-rose-600" />,
      title: 'Avis clients',
      desc: 'Consultez les avis des autres clients pour choisir en toute confiance.',
    },
  ];

  const steps = [
    { n: '1', t: 'Choisissez votre coiffeur', d: 'Parcourez notre sélection de coiffeurs et filtrez par ville.' },
    { n: '2', t: 'Sélectionnez votre prestation', d: 'Coupe, couleur, balayage… choisissez parmi les services proposés.' },
    { n: '3', t: 'Renseignez votre adresse', d: 'Indiquez où vous souhaitez être coiffé(e).' },
    { n: '4', t: 'Profitez !', d: 'Votre coiffeur arrive à l\'heure fixée. Aucun déplacement nécessaire.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-rose-50 via-white to-violet-50 py-20 px-4 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-100 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-100 rounded-full blur-3xl opacity-30 translate-y-1/2 -translate-x-1/3" />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-rose-200">
            <Sparkles className="w-4 h-4" />
            Coiffeurs professionnels à domicile
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Votre coiffeur,
            <span className="text-rose-600"> chez vous</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Réservez en ligne un coiffeur professionnel qui se déplace à domicile.
            Plus besoin de vous déplacer en salon !
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/hairdressers"
              className="flex items-center justify-center gap-2 bg-rose-600 text-white px-8 py-4 rounded-full hover:bg-rose-700 transition-colors font-semibold text-lg shadow-lg shadow-rose-200"
            >
              <Scissors className="w-5 h-5" />
              Trouver un coiffeur
            </Link>
            <Link
              href="/auth/register"
              className="flex items-center justify-center gap-2 bg-white text-gray-700 px-8 py-4 rounded-full hover:bg-gray-50 transition-colors font-semibold text-lg border border-gray-200"
            >
              Devenir coiffeur
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-400 fill-amber-400" /> 4.8/5 en moyenne</div>
            <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-500" /> Coiffeurs certifiés</div>
            <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-blue-500" /> Réservation 24h/24</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Pourquoi choisir CoiffureDomicile ?
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Comment ça marche ?
          </h2>
          <p className="text-center text-gray-500 mb-12">En 4 étapes simples</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-rose-600 text-white rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-4">
                  {s.n}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.t}</h3>
                <p className="text-gray-500 text-sm">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto bg-gradient-to-r from-rose-600 to-rose-500 rounded-3xl p-10 text-center text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-4">Prêt(e) à vous faire coiffer ?</h2>
          <p className="text-rose-100 mb-8 text-lg">Trouvez votre coiffeur idéal et réservez dès maintenant.</p>
          <Link
            href="/hairdressers"
            className="inline-flex items-center gap-2 bg-white text-rose-600 font-semibold px-8 py-4 rounded-full hover:bg-rose-50 transition-colors"
          >
            Voir les coiffeurs disponibles
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
