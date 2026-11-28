import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useMessaging } from '../../hooks/useMessaging';

const mockApiFetch = vi.fn();
const mockCurrentUser = { id: 1, name: 'Test User', email: 'test@test.com' };
const mockOnNewMessage = vi.fn();
const mockOnConversationUpdated = vi.fn();

// Mock aligné sur la VRAIE API de useRealtime : onNewMessage/onConversationUpdated
// retournent une fonction de désabonnement, consommée par les cleanups d'effet.
vi.mock('../../hooks/useRealtime', () => ({
  useRealtime: vi.fn(() => ({
    isConnected: false,
    joinConversation: vi.fn(),
    leaveConversation: vi.fn(),
    onNewMessage: mockOnNewMessage,
    onConversationUpdated: mockOnConversationUpdated,
  })),
}));

describe('useMessaging', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnNewMessage.mockReturnValue(() => {});
    mockOnConversationUpdated.mockReturnValue(() => {});
    mockApiFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ conversations: [] }),
    });
  });

  it('initializes with empty conversations', () => {
    const { result } = renderHook(() =>
      useMessaging(mockCurrentUser as never, true, mockApiFetch)
    );

    expect(result.current.conversations).toEqual([]);
    expect(result.current.activeConvId).toBeNull();
  });

  it('initializes without user', () => {
    const { result } = renderHook(() => useMessaging(null, true, mockApiFetch));

    expect(result.current.conversations).toEqual([]);
    expect(result.current.unreadCount).toBe(0);
  });

  describe('newMessage state', () => {
    it('updates newMessage state', () => {
      const { result } = renderHook(() =>
        useMessaging(mockCurrentUser as never, true, mockApiFetch)
      );

      act(() => {
        result.current.setNewMessage('Hello');
      });

      expect(result.current.newMessage).toBe('Hello');
    });
  });

  describe('isUnread', () => {
    it('returns function for checking unread', () => {
      const { result } = renderHook(() =>
        useMessaging(mockCurrentUser as never, true, mockApiFetch)
      );

      expect(typeof result.current.isUnread).toBe('function');
    });
  });

  describe('realtime handler', () => {
    it("n'ajoute que les messages de la conversation active", async () => {
      const { result } = renderHook(() =>
        useMessaging(mockCurrentUser as never, true, mockApiFetch)
      );

      await waitFor(() => {
        expect(mockOnNewMessage).toHaveBeenCalled();
      });

      mockApiFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ messages: [] }),
      });
      act(() => {
        result.current.selectConversation(5);
      });
      await waitFor(() => {
        expect(result.current.activeConvId).toBe(5);
      });

      // Le changement de conversation réabonne le handler : on récupère le
      // dernier enregistré, dont la closure porte sur activeConvId = 5.
      const lastIndex = mockOnNewMessage.mock.calls.length - 1;
      const handler = mockOnNewMessage.mock.calls[lastIndex]![0] as (
        data: unknown
      ) => void;

      // Message d'une autre conversation : ignoré
      act(() => {
        handler({
          message: { id: 1, content: 'autre conv' },
          conversationId: 9,
        });
      });
      expect(result.current.convMessages).toEqual([]);

      // Message de la conversation active : ajouté
      act(() => {
        handler({
          message: {
            id: 2,
            content: 'bonjour',
            sender: { id: 2, name: 'Bob' },
            createdAt: '',
          },
          conversationId: 5,
        });
      });
      expect(result.current.convMessages).toHaveLength(1);
      expect(result.current.convMessages[0]?.id).toBe(2);
    });
  });
});
