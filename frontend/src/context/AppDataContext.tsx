import { createContext, useContext, type ReactNode } from 'react';
import { useApiInitialization } from '../hooks/useApi';
import type { Skill } from '../types';

interface AppDataContextValue {
  apiStatus: 'checking' | 'ok' | 'down';
  skills: Skill[];
  isLoading: boolean;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

// Instance unique du chargement initial (statut API + skills) partagée par
// toute l'application : un seul polling de santé, un seul fetch des skills.
export function AppDataProvider({ children }: { children: ReactNode }) {
  const { apiStatus, skills, isLoading } = useApiInitialization();

  return (
    <AppDataContext.Provider value={{ apiStatus, skills, isLoading }}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData doit être utilisé dans un <AppDataProvider>');
  }
  return ctx;
}
