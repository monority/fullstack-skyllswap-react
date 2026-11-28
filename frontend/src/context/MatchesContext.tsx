import { createContext, useContext, type ReactNode } from 'react';
import { useMatches } from '../hooks/useMatches';
import { useAuthContext } from './AuthContext';
import type { MatchFilters } from '../types';

interface MatchesContextValue {
  matchPreview: ReturnType<typeof useMatches>['matchPreview'];
  topMatches: ReturnType<typeof useMatches>['topMatches'];
  matchFilters: MatchFilters;
  matchHintMessage: string;
  updateFilters: (filters: MatchFilters) => void;
}

const MatchesContext = createContext<MatchesContextValue | null>(null);

export function MatchesProvider({ children }: { children: ReactNode }) {
  const { currentUser, authResolved, apiFetch } = useAuthContext();
  const {
    matchPreview,
    matchHintMessage,
    matchFilters,
    updateFilters,
    topMatches,
  } = useMatches(currentUser, authResolved, apiFetch);

  return (
    <MatchesContext.Provider
      value={{
        matchPreview,
        topMatches,
        matchFilters,
        matchHintMessage,
        updateFilters,
      }}
    >
      {children}
    </MatchesContext.Provider>
  );
}

export function useMatchesContext(): MatchesContextValue {
  const ctx = useContext(MatchesContext);
  if (!ctx) {
    throw new Error(
      'useMatchesContext doit être utilisé dans un <MatchesProvider>'
    );
  }
  return ctx;
}
