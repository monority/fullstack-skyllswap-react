import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthForm } from '../components';
import { useAuthContext } from '../context/AuthContext';

const DEMO_ACCOUNT = { email: 'demo@skyllswap.app', password: 'Demo1234!' };

interface PlatformStats {
  members: number;
  skills: number;
  exchanges: number;
}

const STEPS = [
  {
    title: 'Crée ton profil',
    text: 'Ta ville, ta disponibilité, ce que tu maîtrises et ce que tu cherches. Deux minutes suffisent.',
  },
  {
    title: 'Trouve tes matchs',
    text: 'On croise ce que tu proposes avec ce que les autres cherchent — et l’inverse. Tu vois tout de suite qui échanger quoi.',
  },
  {
    title: 'Échange, en vrai',
    text: 'Discute directement par messagerie, cadre un créneau, apprends. Gratuit, entre pairs.',
  },
];

const FAQ = [
  {
    q: 'C’est payant ?',
    a: 'Non. SkyllSwap est gratuit : tu échanges ton temps et tes compétences, pas de l’argent.',
  },
  {
    q: 'Comment fonctionne le matching ?',
    a: 'On croise ce que tu proposes avec ce que les autres membres cherchent, et réciproquement. Plus ton profil est complet, plus les matchs sont pertinents.',
  },
  {
    q: 'Qui peut voir mon profil ?',
    a: 'Les membres inscrits : ton prénom, ta ville et tes compétences. Ton email n’est jamais affiché publiquement.',
  },
  {
    q: 'Comment démarrer ?',
    a: 'Crée ton compte, remplis ton profil en deux minutes, puis contacte un match depuis la page Matchs.',
  },
];

export default function LandingPage() {
  const { currentUser, handleLogin, handleRegister } = useAuthContext();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Compteurs publics : masqués si l'API ne répond pas, jamais bloquants.
  useEffect(() => {
    if (currentUser) return;
    let cancelled = false;

    fetch('/api/stats')
      .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: PlatformStats) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        /* bandeau masqué silencieusement */
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  // Utilisateur déjà connecté : le dashboard est accessible directement.
  if (currentUser) {
    return <Navigate to="/home" replace />;
  }

  return (
    <main className="auth-landing" aria-busy={false}>
      <div className="auth-landing-inner">
        <div className="auth-landing-brand">
          <div className="auth-logo__title">
            <div className="auth-logo">
              <img
                src="/logo-brand.svg"
                alt="Skyllswap"
                width="28"
                height="28"
              />
            </div>
            <h1>Skyllswap</h1>
          </div>

          <p>
            Échange tes compétences,
            <br />
            apprends ensemble.
          </p>
          <ul className="auth-bullets">
            <li>
              <span className="auth-bullets__icon">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
              Trouve des partenaires d'apprentissage locaux
            </li>
            <li>
              <span className="auth-bullets__icon">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </span>
              Propose ce que tu maîtrises, demande ce que tu veux apprendre
            </li>
            <li>
              <span className="auth-bullets__icon">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
              Échange directement par messagerie
            </li>
          </ul>
        </div>

        <div className="auth-landing-card">
          <AuthForm
            onLogin={async (email, password) => {
              setAuthLoading(true);
              try {
                return await handleLogin(email, password);
              } finally {
                setAuthLoading(false);
              }
            }}
            onRegister={async (name, email, password) => {
              setAuthLoading(true);
              try {
                return await handleRegister(name, email, password);
              } finally {
                setAuthLoading(false);
              }
            }}
            loading={authLoading}
            demoAccount={DEMO_ACCOUNT}
          />
        </div>
      </div>

      {stats && stats.members > 0 && (
        <section className="landing-stats" aria-label="SkyllSwap en chiffres">
          <div className="landing-stats__item">
            <span className="landing-stats__value">{stats.members}</span>
            <span className="landing-stats__label">membres</span>
          </div>
          <div className="landing-stats__item">
            <span className="landing-stats__value">{stats.skills}</span>
            <span className="landing-stats__label">
              compétences au catalogue
            </span>
          </div>
          <div className="landing-stats__item">
            <span className="landing-stats__value">{stats.exchanges}</span>
            <span className="landing-stats__label">échanges en cours</span>
          </div>
        </section>
      )}

      <section className="landing-section" aria-labelledby="landing-how-title">
        <h2 id="landing-how-title">Comment ça marche</h2>
        <ol className="landing-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="landing-step">
              <span className="landing-step__number" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="landing-step__title">{step.title}</h3>
              <p className="landing-step__text">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="landing-section"
        aria-labelledby="landing-example-title"
      >
        <h2 id="landing-example-title">Un échange, concrètement</h2>
        <div className="landing-example">
          <article className="landing-example__card">
            <div className="landing-example__avatar" aria-hidden="true">
              M
            </div>
            <h3>Marie</h3>
            <p className="landing-example__line">
              <span className="landing-example__arrow" aria-hidden="true">
                ↑
              </span>
              donne <strong>React</strong>
            </p>
            <p className="landing-example__line">
              <span className="landing-example__arrow" aria-hidden="true">
                ↓
              </span>
              cherche <strong>Photographie</strong>
            </p>
            <p className="landing-example__city">Paris</p>
          </article>

          <div className="landing-example__score" aria-hidden="true">
            <span>100 %</span>
            compatibles
          </div>

          <article className="landing-example__card">
            <div className="landing-example__avatar" aria-hidden="true">
              T
            </div>
            <h3>Tom</h3>
            <p className="landing-example__line">
              <span className="landing-example__arrow" aria-hidden="true">
                ↑
              </span>
              donne <strong>Photographie</strong>
            </p>
            <p className="landing-example__line">
              <span className="landing-example__arrow" aria-hidden="true">
                ↓
              </span>
              cherche <strong>React</strong>
            </p>
            <p className="landing-example__city">Paris</p>
          </article>
        </div>
        <p className="landing-example__hint">
          Exemple illustratif — ton profil génère tes propres matchs, avec les
          vraies compétences en jeu.
        </p>
      </section>

      <section className="landing-section" aria-labelledby="landing-faq-title">
        <h2 id="landing-faq-title">Questions fréquentes</h2>
        <div className="landing-faq">
          {FAQ.map(item => (
            <details key={item.q} className="landing-faq__item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <p>© 2026 Skyllswap — échange de compétences entre pairs</p>
      </footer>
    </main>
  );
}
