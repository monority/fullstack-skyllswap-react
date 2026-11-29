import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi, type ApiFetch } from '../hooks/useApi';
import { useAuth } from '../hooks/useAuth';
import type { User } from '../types';

interface AuthResult {
  success: boolean;
  message?: string;
}

interface AuthContextValue {
  apiFetch: ApiFetch;
  currentUser: User | null;
  authResolved: boolean;
  handleLogin: (email: string, password: string) => Promise<AuthResult>;
  handleRegister: (
    name: string,
    email: string,
    password: string
  ) => Promise<AuthResult>;
  handleLogout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { apiFetch } = useApi();
  const { currentUser, authResolved, login, register, logout } =
    useAuth(apiFetch);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const result = await login(email, password);
      if (result.success) {
        navigate('/home');
      }
      return result;
    },
    [login, navigate]
  );

  const handleRegister = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await register(name, email, password);
      if (result.success) {
        // Onboarding : le profil d'abord, les matchs ensuite.
        navigate('/profile');
      }
      return result;
    },
    [register, navigate]
  );

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  return (
    <AuthContext.Provider
      value={{
        apiFetch,
        currentUser,
        authResolved,
        handleLogin,
        handleRegister,
        handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext doit être utilisé dans un <AuthProvider>');
  }
  return ctx;
}
