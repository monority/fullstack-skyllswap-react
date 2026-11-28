import { Navigate } from 'react-router-dom';
import { AuthForm } from '../components';
import { useAuthContext } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';

export default function LandingPage() {
  const { currentUser, handleLogin, handleRegister } = useAuthContext();
  const { apiStatus, isLoading } = useAppData();

  // Utilisateur déjà connecté : le dashboard est accessible directement.
  if (currentUser) {
    return <Navigate to="/home" replace />;
  }

  return (
    <main className="auth-landing" aria-busy={isLoading}>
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
            Échangez vos compétences,
            <br />
            apprenez ensemble.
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
              Trouvez des partenaires d'apprentissage locaux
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
              Proposez ce que vous maîtrisez, demandez ce que vous voulez
              apprendre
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
              Échangez directement par messagerie
            </li>
          </ul>
        </div>

        <div className="auth-landing-card">
          <AuthForm
            onLogin={handleLogin}
            onRegister={handleRegister}
            loading={false}
            demoAccount={{ email: 'demo@skyllswap.app', password: 'Demo1234!' }}
          />
        </div>
      </div>

      {!isLoading && (
        <div className="auth-health-module">
          <div className="auth-health-module__card">
            <div className="auth-health-module__icon">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
            </div>
            <div className="auth-health-module__body">
              <div className="auth-health-module__top">
                <span className="auth-health-module__title">
                  Statut du serveur
                </span>
                <div
                  className={`auth-health-module__pill${apiStatus === 'ok' ? ' auth-health-module__pill--on' : apiStatus === 'checking' ? ' auth-health-module__pill--checking' : ' auth-health-module__pill--off'}`}
                >
                  <span
                    className={`auth-health-module__dot${apiStatus === 'ok' ? ' auth-health-module__dot--on' : apiStatus === 'checking' ? ' auth-health-module__dot--checking' : ' auth-health-module__dot--off'}`}
                  />
                  {apiStatus === 'ok'
                    ? 'Opérationnel'
                    : apiStatus === 'down'
                      ? 'Hors ligne'
                      : 'Vérification...'}
                </div>
              </div>
              <div className="auth-health-module__details">
                <div className="auth-health-module__detail">
                  <span className="auth-health-module__detail-label">
                    Service
                  </span>
                  <span className="auth-health-module__detail-value">
                    API Skyllswap
                  </span>
                </div>
                <div className="auth-health-module__divider" />
                <div className="auth-health-module__detail">
                  <span className="auth-health-module__detail-label">
                    Statut
                  </span>
                  <span className="auth-health-module__detail-value">
                    {apiStatus === 'ok'
                      ? 'En ligne'
                      : apiStatus === 'down'
                        ? 'Hors ligne'
                        : 'Vérification...'}
                  </span>
                </div>
                <div className="auth-health-module__divider" />
                <div className="auth-health-module__detail">
                  <span className="auth-health-module__detail-label">
                    Rafraîchissement
                  </span>
                  <span className="auth-health-module__detail-value">
                    Toutes les 10 secondes
                  </span>
                </div>
              </div>
            </div>
            <div
              className={`auth-health-module__bar${apiStatus === 'ok' ? ' auth-health-module__bar--on' : apiStatus === 'checking' ? ' auth-health-module__bar--checking' : ' auth-health-module__bar--off'}`}
            />
          </div>
        </div>
      )}
    </main>
  );
}
