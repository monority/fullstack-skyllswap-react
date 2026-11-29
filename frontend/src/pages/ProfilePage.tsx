import { ProfileForm } from '../components';
import { useAuthContext } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useProfile } from '../hooks/useProfile';

export default function ProfilePage() {
  const { currentUser, apiFetch, authResolved } = useAuthContext();
  const { skills } = useAppData();
  const {
    profileForm,
    updateProfileField,
    updateProfileSkills,
    saveProfile,
    profileLoading,
    profileSaving,
    profileMessage,
  } = useProfile(currentUser, apiFetch, authResolved);

  const offersCount = profileForm.offers.length;
  const needsCount = profileForm.needs.length;

  const missing: string[] = [];
  if (profileForm.city.trim().length < 2) missing.push('ta ville');
  if (offersCount === 0) missing.push('au moins une compétence à proposer');
  if (needsCount === 0) missing.push('au moins une compétence à apprendre');
  const profileComplete = missing.length === 0;

  return (
    <div className="main-section">
      <div className="main-section__header">Profil</div>
      <div className="main-section__body">
        {!profileComplete && (
          <div className="profile-completion" role="status">
            <strong>
              Complète ton profil pour débloquer des matchs pertinents.
            </strong>{' '}
            Il te manque : {missing.join(', ')}.
          </div>
        )}

        <div className="profile-hero">
          <div className="profile-hero__art" aria-hidden="true">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <circle
                cx="32"
                cy="22"
                r="12"
                fill="currentColor"
                opacity="0.18"
              />
              <path
                d="M14 52c2.5-10.5 11-16 18-16s15.5 5.5 18 16"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M22 22l6 6 14-14"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="profile-hero__body">
            <p className="profile-hero__eyebrow">Profil public</p>
            <h3 className="profile-hero__title">
              Optimise ta carte d&apos;échange
            </h3>
            <p className="profile-hero__text">
              Ta ville, ta disponibilité et tes compétences servent à générer
              des matchs plus pertinents.
            </p>
            <div className="profile-hero__chips">
              <span className="profile-hero__chip">
                Ville: {profileForm.city || 'Non renseignée'}
              </span>
              <span className="profile-hero__chip">
                Disponibilité: {profileForm.availability || 'À définir'}
              </span>
            </div>
          </div>
          <div className="profile-hero__stats">
            <div className="profile-hero__stat profile-hero__stat--offers">
              <span className="profile-hero__stat-value">{offersCount}</span>
              <span className="profile-hero__stat-label">
                Compétences proposées
              </span>
            </div>
            <div className="profile-hero__stat profile-hero__stat--needs">
              <span className="profile-hero__stat-value">{needsCount}</span>
              <span className="profile-hero__stat-label">
                Compétences recherchées
              </span>
            </div>
          </div>
        </div>

        <div className="profile-header">
          <div className="profile-header__avatar">
            {currentUser?.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-header__info">
            <span className="profile-header__name">{currentUser?.name}</span>
            <span className="profile-header__email">{currentUser?.email}</span>
          </div>
        </div>
        <ProfileForm
          form={profileForm}
          onUpdateField={updateProfileField}
          onUpdateSkills={updateProfileSkills}
          suggestions={skills}
          onSave={saveProfile}
          loading={profileLoading}
          saving={profileSaving}
          message={profileMessage}
        />
      </div>
    </div>
  );
}
