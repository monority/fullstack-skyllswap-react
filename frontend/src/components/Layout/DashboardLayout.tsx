import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { MatchesProvider } from '../../context/MatchesContext';
import {
  MessagingProvider,
  useMessagingContext,
} from '../../context/MessagingContext';
import SectionLoader from './SectionLoader';

const NAV_ITEMS = [
  {
    path: '/home',
    label: 'Accueil',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    path: '/matches',
    label: 'Matchs',
    icon: (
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
    ),
  },
  {
    path: '/skills',
    label: 'Compétences',
    icon: (
      <svg
        width="16"
        height="16"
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
    label: 'Profil',
    icon: (
      <svg
        width="16"
        height="16"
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
    label: 'Messagerie',
    icon: (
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
    ),
  },
];

// Route protégée : rend le dashboard si connecté, sinon renvoie vers la landing.
export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, authResolved } = useAuthContext();
  const { isLoading } = useAppData();

  if (!currentUser) {
    if (!authResolved) {
      return <SectionLoader />;
    }
    return <Navigate to="/" replace />;
  }

  return (
    <MatchesProvider>
      <MessagingProvider>
        <main className="dashboard" aria-busy={isLoading}>
          {/* ── Sidebar ── */}
          <aside className="dashboard-sidebar">
            <div className="sidebar-identity">
              <div className="profile-header__avatar">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="profile-header__info">
                <span className="profile-header__name">{currentUser.name}</span>
                <span className="profile-header__email">
                  {currentUser.email}
                </span>
              </div>
            </div>

            <nav className="sidebar-nav" aria-label="Navigation">
              {NAV_ITEMS.map(item => {
                const active = location.pathname.startsWith(item.path);
                return (
                  <button
                    key={item.path}
                    type="button"
                    data-testid={`nav-${item.path.slice(1)}`}
                    aria-current={active ? 'page' : undefined}
                    className={`sidebar-nav__link${active ? ' sidebar-nav__link--active' : ''}`}
                    onClick={() => navigate(item.path)}
                  >
                    {item.icon}
                    <span className="sidebar-nav__label">{item.label}</span>
                    {item.path === '/messaging' && <UnreadBadge />}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* ── Main ── */}
          <div className="dashboard-main">
            <Outlet />
          </div>
        </main>
      </MessagingProvider>
    </MatchesProvider>
  );
}

function UnreadBadge() {
  const { unreadCount } = useMessagingContext();
  if (unreadCount <= 0) return null;
  return <span className="sidebar-nav__badge">{unreadCount}</span>;
}
