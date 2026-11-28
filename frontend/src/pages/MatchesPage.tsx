import { lazy, Suspense } from 'react';
import SectionLoader from '../components/Layout/SectionLoader';

const MatchSection = lazy(() =>
  import('../components/Matches/MatchSection').then(m => ({
    default: m.default,
  }))
);

export default function MatchesPage() {
  return (
    <div className="main-section">
      <div className="main-section__header">Matchs</div>
      <div className="main-section__body">
        <Suspense fallback={<SectionLoader />}>
          <MatchSection />
        </Suspense>
      </div>
    </div>
  );
}
