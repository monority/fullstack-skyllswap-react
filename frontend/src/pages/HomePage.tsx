import { useNavigate } from 'react-router-dom';
import Button from '../components/UI/Button';
import { useAuthContext } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useMatchesContext } from '../context/MatchesContext';
import { useMessagingContext } from '../context/MessagingContext';
import { truncateText } from '../utils';

export default function HomePage() {
  const navigate = useNavigate();
  const { currentUser } = useAuthContext();
  const { skills } = useAppData();
  const { topMatches } = useMatchesContext();
  const {
    conversations,
    isUnread,
    selectConversation,
    unreadCount,
    startConversationWith,
  } = useMessagingContext();

  const bestMatch = topMatches[0] ?? null;
  const firstUnread =
    conversations.find(conversation => isUnread(conversation)) ?? null;

  return (
    <div className="main-section">
      <div className="main-section__header">Accueil</div>
      <div className="main-section__body">
        <div className="home-welcome">
          <h2 className="home-welcome__title">
            Bonjour, {currentUser?.name.split(' ')[0]}&nbsp;👋
          </h2>
          <p className="home-welcome__sub">
            Voici un résumé de ton activité sur Skyllswap.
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

        <div className="home-dashboard">
          <section className="home-block" aria-labelledby="home-best-match">
            <h3 className="home-block__title" id="home-best-match">
              Ton meilleur match
            </h3>
            {bestMatch ? (
              <div className="home-match">
                <div className="home-match__header">
                  <div className="match-row__avatar">
                    {bestMatch.pseudo.charAt(0).toUpperCase()}
                  </div>
                  <span className="home-match__name">{bestMatch.pseudo}</span>
                  <span
                    className="match-score"
                    title="Part de compétences en commun entre vos deux profils (bonus si l'échange est réciproque)"
                  >
                    {bestMatch.compatibility}%
                  </span>
                </div>
                <div className="match-row__skills">
                  {bestMatch.givesSkills.length > 0 && (
                    <span className="match-row__give">
                      <span
                        className="match-row__skill-prefix"
                        aria-hidden="true"
                      >
                        ↑
                      </span>
                      Te donne :{' '}
                      <strong>{bestMatch.givesSkills.join(', ')}</strong>
                    </span>
                  )}
                  {bestMatch.wantsSkills.length > 0 && (
                    <span className="match-row__want">
                      <span
                        className="match-row__skill-prefix"
                        aria-hidden="true"
                      >
                        ↓
                      </span>
                      Cherche :{' '}
                      <strong>{bestMatch.wantsSkills.join(', ')}</strong>
                    </span>
                  )}
                </div>
                <Button
                  size="sm"
                  onClick={() => startConversationWith(bestMatch.matchId)}
                  aria-label={`Contacter ${bestMatch.pseudo}`}
                >
                  Contacter {bestMatch.pseudo}
                </Button>
              </div>
            ) : (
              <div className="home-empty">
                <p>Aucun match pour l’instant.</p>
                <Button size="sm" onClick={() => navigate('/profile')}>
                  Compléter mon profil
                </Button>
              </div>
            )}
          </section>

          <section className="home-block" aria-labelledby="home-unread">
            <h3 className="home-block__title" id="home-unread">
              Messages non lus
            </h3>
            {firstUnread ? (
              <div className="home-unread">
                <span className="home-unread__name">
                  {firstUnread.participants.find(
                    participant => participant.id !== currentUser?.id
                  )?.name ?? 'Conversation'}
                </span>
                <p className="home-unread__preview">
                  {truncateText(firstUnread.messages?.[0]?.content ?? '', 60)}
                </p>
                <Button
                  size="sm"
                  onClick={() => {
                    selectConversation(firstUnread.id);
                    navigate('/messaging');
                  }}
                >
                  Ouvrir la conversation
                </Button>
              </div>
            ) : (
              <div className="home-empty">
                <p>Aucun message non lu. Tout est à jour.</p>
                <Button size="sm" onClick={() => navigate('/messaging')}>
                  Voir la messagerie
                </Button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
