import { useNavigate } from 'react-router-dom';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Button from '../UI/Button';
import { AVAILABILITY_OPTIONS } from '../../constants';
import { useAuthContext } from '../../context/AuthContext';
import { useMatchesContext } from '../../context/MatchesContext';
import { useMessagingContext } from '../../context/MessagingContext';

function MatchSection() {
  const navigate = useNavigate();
  const { currentUser } = useAuthContext();
  const {
    topMatches,
    matchFilters,
    matchHintMessage: hintMessage,
    updateFilters,
  } = useMatchesContext();
  const { startConversationWith } = useMessagingContext();

  const onStartConversation = (matchId: number) => {
    startConversationWith(matchId).catch(() => navigate('/matches'));
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateFilters({ ...matchFilters, city: e.target.value });
  };

  const handleAvailabilityChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    updateFilters({ ...matchFilters, availability: e.target.value });
  };

  return (
    <div className="matches-container">
      {currentUser && (
        <div className="matches-filters">
          <div className="matches-filter">
            <svg
              className="matches-filter__icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <Input
              value={matchFilters.city}
              onChange={handleCityChange}
              placeholder="Ville..."
              aria-label="Ville"
              className="matches-filter__input"
            />
          </div>
          <Select
            value={matchFilters.availability}
            onChange={handleAvailabilityChange}
            aria-label="Disponibilité"
            options={[
              { value: '', label: 'Toutes dispo.' },
              ...AVAILABILITY_OPTIONS,
            ]}
          />
        </div>
      )}
      {currentUser && topMatches.length === 0 && (
        <div className="matches-empty">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <path d="m8 12 3 3 5-5"></path>
          </svg>
          <p>Aucun profil correspondant</p>
          <span>
            Un match, c'est un profil dont les compétences complètent les
            tiennes. Élargis tes filtres ou complète ton profil.
          </span>
        </div>
      )}

      {currentUser && (
        <div className="matches-list">
          {topMatches.map(match => {
            const hasOverlap =
              match.givesSkills.length > 0 || match.wantsSkills.length > 0;
            return (
              <div key={match.matchId} className="match-row">
                <div className="match-row__avatar-wrap">
                  <div className="match-row__avatar">
                    {match.pseudo.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className="match-row__info">
                  <div className="match-row__header">
                    <span className="match-row__name">{match.pseudo}</span>
                    <span
                      className="match-score"
                      title="Part de compétences en commun entre vos deux profils (bonus si l'échange est réciproque)"
                    >
                      {match.compatibility}%
                    </span>
                  </div>
                  {(match.city || match.availability) && (
                    <span className="match-row__meta">
                      {match.city}
                      {match.availability ? ` · ${match.availability}` : ''}
                    </span>
                  )}
                  <div className="match-row__skills">
                    {hasOverlap ? (
                      <>
                        {match.givesSkills.length > 0 && (
                          <span className="match-row__give">
                            <span className="match-row__skill-prefix">↑</span>
                            <span className="match-row__skill-text">
                              Te donne :{' '}
                              <strong>{match.givesSkills.join(', ')}</strong>
                            </span>
                          </span>
                        )}
                        {match.wantsSkills.length > 0 && (
                          <span className="match-row__want">
                            <span className="match-row__skill-prefix">↓</span>
                            <span className="match-row__skill-text">
                              Cherche :{' '}
                              <strong>{match.wantsSkills.join(', ')}</strong>
                            </span>
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="match-row__want">
                        Pas de compétence en commun directe — discutez,
                        élargissez !
                      </span>
                    )}
                  </div>
                </div>
                <div className="match-row__actions">
                  <Button
                    size="sm"
                    onClick={() => onStartConversation(match.matchId)}
                    aria-label={`Contacter ${match.pseudo}`}
                  >
                    Contacter
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="matches-hint">
        {hintMessage || 'Calcul du matching en cours...'}
      </p>
    </div>
  );
}

export default MatchSection;
