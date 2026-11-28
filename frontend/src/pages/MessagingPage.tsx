import { lazy, Suspense } from 'react';
import SectionLoader from '../components/Layout/SectionLoader';

const MessagingPanel = lazy(() =>
  import('../components/Messaging/MessagingPanel').then(m => ({
    default: m.default,
  }))
);

export default function MessagingPage() {
  return (
    <div className="main-section main-section--messaging">
      <Suspense fallback={<SectionLoader />}>
        <MessagingPanel />
      </Suspense>
    </div>
  );
}
