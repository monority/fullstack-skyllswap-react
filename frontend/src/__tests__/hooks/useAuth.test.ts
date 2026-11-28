import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useAuth } from '../../hooks/useAuth';
import { apiService } from '../../services/api';
import type { User } from '../../types';

const mockApiFetch = vi.fn();

vi.mock('../../services/api', () => ({
  apiService: {
    postJson: vi.fn(),
    setCsrfToken: vi.fn(),
    clearCsrfToken: vi.fn(),
  },
}));

const mockUser: User = {
  id: 7,
  name: 'Nyx',
  email: 'nyx@test.com',
  profile: null,
};

const jsonResponse = (body: unknown, ok = true, status = ok ? 200 : 400) => ({
  ok,
  status,
  json: vi.fn().mockResolvedValue(body),
});

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApiFetch.mockResolvedValue(jsonResponse({}, false, 404));
  });

  describe('logout', () => {
    it('clears current user on logout', async () => {
      mockApiFetch.mockImplementationOnce(() => new Promise(() => {}));
      mockApiFetch.mockResolvedValueOnce({ ok: true });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      await act(async () => {
        await result.current.logout();
      });

      await waitFor(() => {
        expect(result.current.currentUser).toBeNull();
      });
    });

    it('calls logout endpoint', async () => {
      mockApiFetch.mockImplementationOnce(() => new Promise(() => {}));
      mockApiFetch.mockResolvedValueOnce({ ok: true });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      await act(async () => {
        await result.current.logout();
      });

      expect(mockApiFetch).toHaveBeenCalledWith('/api/auth/logout', {
        method: 'POST',
      });
    });
  });

  describe('authResolved', () => {
    it('starts as false', () => {
      mockApiFetch.mockImplementation(() => new Promise(() => {}));

      const { result } = renderHook(() => useAuth(mockApiFetch));

      expect(result.current.authResolved).toBe(false);
    });
  });

  describe('fetchMe', () => {
    it('déconnecte quand /me renvoie une erreur non-401', async () => {
      mockApiFetch.mockResolvedValue(jsonResponse({}, false, 500));

      const { result } = renderHook(() => useAuth(mockApiFetch));

      await waitFor(() => {
        expect(result.current.authResolved).toBe(true);
      });
      expect(result.current.currentUser).toBeNull();
    });

    // Régression : après un refresh réussi, le code continuait à parser la
    // réponse 401 d'origine → l'utilisateur apparaissait déconnecté.
    it('rétablit la session quand le refresh réussit après un 401', async () => {
      mockApiFetch
        .mockResolvedValueOnce(jsonResponse({}, false, 401))
        .mockResolvedValueOnce(jsonResponse({ user: mockUser }));

      (apiService.postJson as Mock).mockResolvedValue({
        response: jsonResponse({ user: mockUser, csrfToken: 'csrf-123' }),
        data: { user: mockUser, csrfToken: 'csrf-123' },
      });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      await waitFor(() => {
        expect(result.current.authResolved).toBe(true);
      });

      expect(result.current.currentUser).not.toBeNull();
      expect(result.current.currentUser).toMatchObject({ id: 7, name: 'Nyx' });
      // Le /me a bien été réinterrogé après le refresh
      expect(mockApiFetch).toHaveBeenCalledTimes(2);
    });

    it('déconnecte quand le refresh échoue après un 401', async () => {
      mockApiFetch.mockResolvedValueOnce(jsonResponse({}, false, 401));

      (apiService.postJson as Mock).mockResolvedValue({
        response: jsonResponse({}, false, 401),
        data: {},
      });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      await waitFor(() => {
        expect(result.current.authResolved).toBe(true);
      });

      expect(result.current.currentUser).toBeNull();
      // Pas de second /me sans refresh valide
      expect(mockApiFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('login', () => {
    it('définit l’utilisateur et le token csrf à la connexion', async () => {
      mockApiFetch.mockImplementation(() => new Promise(() => {}));

      (apiService.postJson as Mock).mockResolvedValue({
        response: jsonResponse({ user: mockUser, csrfToken: 'csrf-abc' }),
        data: { user: mockUser, csrfToken: 'csrf-abc' },
      });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      let authResult;
      await act(async () => {
        authResult = await result.current.login('nyx@test.com', 'password123');
      });

      expect(authResult).toEqual({ success: true });
      expect(result.current.currentUser).toMatchObject({ id: 7 });
      expect(apiService.setCsrfToken).toHaveBeenCalledWith('csrf-abc');
    });

    it('retourne le message d’erreur de l’API', async () => {
      mockApiFetch.mockImplementation(() => new Promise(() => {}));

      (apiService.postJson as Mock).mockResolvedValue({
        response: jsonResponse({ message: 'invalid credentials' }, false, 401),
        data: { message: 'invalid credentials' },
      });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      let authResult;
      await act(async () => {
        authResult = await result.current.login('nyx@test.com', 'wrong');
      });

      expect(authResult).toEqual({
        success: false,
        message: 'invalid credentials',
      });
      expect(result.current.currentUser).toBeNull();
    });
  });

  describe('register', () => {
    it('définit l’utilisateur après inscription', async () => {
      mockApiFetch.mockImplementation(() => new Promise(() => {}));

      (apiService.postJson as Mock).mockResolvedValue({
        response: jsonResponse({ user: mockUser, csrfToken: 'csrf-new' }),
        data: { user: mockUser, csrfToken: 'csrf-new' },
      });

      const { result } = renderHook(() => useAuth(mockApiFetch));

      let authResult;
      await act(async () => {
        authResult = await result.current.register(
          'Nyx',
          'nyx@test.com',
          'password123'
        );
      });

      expect(authResult).toEqual({ success: true });
      expect(result.current.currentUser).toMatchObject({ id: 7 });
      expect(apiService.postJson).toHaveBeenCalledWith('/api/auth/register', {
        name: 'Nyx',
        email: 'nyx@test.com',
        password: 'password123',
      });
    });
  });
});
