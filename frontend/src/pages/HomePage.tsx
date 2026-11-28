import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useMatchesContext } from '../context/MatchesContext';
import { useMessagingContext } from '../context/MessagingContext';

const ACTIONS = [
  {
    path: '/matches',
    title: 'Mes matchs',
    descDesktop: 'Découvrez vos meilleurs profils compatibles',
    descMobile: 'Profils compatibles',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m8 12 3 3 5-5" />
      </svg>
    ),
  },
  {
    path: '/skills',
    title: 'Compétences',
    descDesktop: 'Explorez toutes les compétences disponibles',
    descMobile: 'Toutes les compétences',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    path: '/profile',
    title: 'Mon profil',
    descDesktop: 'Mettez à jour votre localisation et vos compétences',
    descMobile: 'Mise à jour du profil',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    path: '/messaging',
    title: 'Messagerie',
    descDesktop: 'Échangez avec vos partenaires',
    descMobile: 'Échangez avec vos partenaires',
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { currentUser } = useAuthContext();
  const { skills } = useAppData();
  const { topMatches } = useMatchesContext();
  const { unreadCount } = useMessagingContext();

  return (
    <div className="main-section">
      <div className="main-section__header">Accueil</div>
      <div className="main-section__body">
        <div className="home-welcome">
          <h2 className="home-welcome__title">
            Bonjour, {currentUser?.name.split(' ')[0]}&nbsp;👋
          </h2>
          <p className="home-welcome__sub">
            Voici un résumé de votre activité sur Skyllswap.
          </p>
        </div>

        <div className="home-stats">
          <div className="home-stat-card home-stat-card--matches">
            <div className="home-stat-card__top">
              <span className="home-stat-card__icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m8 12 3 3 5-5" />
                </svg>
              </span>
              <span className="home-stat-card__label">Matchs disponibles</span>
            </div>
            <span className="home-stat-card__value">{topMatches.length}</span>
          </div>
          <div className="home-stat-card home-stat-card--skills">
            <div className="home-stat-card__top">
              <span className="home-stat-card__icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 3v18" />
                  <path d="M5 8h14" />
                  <path d="M7 16h10" />
                </svg>
              </span>
              <span className="home-stat-card__label">Compétences</span>
            </div>
            <span className="home-stat-card__value">{skills.length}</span>
          </div>
          <div className="home-stat-card home-stat-card--messages">
            <div className="home-stat-card__top">
              <span className="home-stat-card__icon" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
              <span className="home-stat-card__label">Messages non lus</span>
            </div>
            <span className="home-stat-card__value">{unreadCount}</span>
          </div>
        </div>

        <h3 className="home-section-title">Actions rapides</h3>
        <div className="home-actions">
          {ACTIONS.map(action => (
            <button
              key={action.path}
              className="home-action-card"
              onClick={() => navigate(action.path)}
            >
              <div className="home-action-card__icon">{action.icon}</div>
              <div className="home-action-card__body">
                <span className="home-action-card__title">
                  {action.title}
                  {action.path === '/messaging' && unreadCount > 0 && (
                    <span className="home-action-card__badge">
                      {unreadCount}
                    </span>
                  )}
                </span>
                <span className="home-action-card__desc">
                  <span className="home-action-card__desc-text home-action-card__desc-text--desktop">
                    {action.descDesktop}
                  </span>
                  <span className="home-action-card__desc-text home-action-card__desc-text--mobile">
                    {action.descMobile}
                  </span>
                </span>
              </div>
              <svg
                className="home-action-card__arrow"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
