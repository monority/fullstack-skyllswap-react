import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMessaging } from '../hooks/useMessaging';
import { useAuthContext } from './AuthContext';

const MessagingContext = createContext<
  | (ReturnType<typeof useMessaging> & {
      /** Démarre une conversation avec un match puis redirige vers la messagerie. */
      startConversationWith: (matchId: number) => Promise<void>;
    })
  | null
>(null);

// État de messagerie partagé au niveau du dashboard : badge de non-lus dans la
// sidebar, compteur de la page d'accueil et panneau de messagerie lisent la
// même source — plus aucun props drilling.
export function MessagingProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { currentUser, authResolved, apiFetch } = useAuthContext();
  const messaging = useMessaging(currentUser, authResolved, apiFetch);
  const { startConversation } = messaging;

  const startConversationWith = useCallback(
    async (matchId: number) => {
      await startConversation(matchId);
      navigate('/messaging');
    },
    [startConversation, navigate]
  );

  return (
    <MessagingContext.Provider value={{ ...messaging, startConversationWith }}>
      {children}
    </MessagingContext.Provider>
  );
}

export function useMessagingContext() {
  const ctx = useContext(MessagingContext);
  if (!ctx) {
    throw new Error(
      'useMessagingContext doit être utilisé dans un <MessagingProvider>'
    );
  }
  return ctx;
}
