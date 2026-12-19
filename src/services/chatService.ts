import { apiRequest } from './api';
import { ChatMessage, SupportChatSession } from '../types';

export async function initCustomerChatSession(
  name?: string,
  email?: string
): Promise<{ session: SupportChatSession; messages: ChatMessage[] }> {
  return apiRequest<{ session: SupportChatSession; messages: ChatMessage[] }>('/api/chat/session', {
    method: 'POST',
    body: JSON.stringify({ name, email }),
  });
}

export async function sendCustomerMessage(chatId: string, text: string): Promise<ChatMessage> {
  const data = await apiRequest<{ message: ChatMessage }>(`/api/chat/${encodeURIComponent(chatId)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  return data.message;
}

export async function markCustomerChatRead(chatId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/chat/${encodeURIComponent(chatId)}/read`, {
    method: 'POST',
  });
}

export function subscribeToCustomerChat(
  chatId: string,
  onUpdate: (messages: ChatMessage[], session: SupportChatSession) => void,
  intervalMs = 4000
): () => void {
  let active = true;
  let timer: number | undefined;

  const poll = async () => {
    if (!active) return;
    if (typeof document !== 'undefined' && document.hidden) {
      timer = window.setTimeout(poll, intervalMs);
      return;
    }
    try {
      const data = await apiRequest<{ messages: ChatMessage[]; session: SupportChatSession }>(
        `/api/chat/${encodeURIComponent(chatId)}/messages`
      );
      if (active) onUpdate(data.messages || [], data.session);
    } catch {
      // Quietly retry on transient network blips
    } finally {
      if (active) {
        timer = window.setTimeout(poll, intervalMs);
      }
    }
  };

  poll();

  return () => {
    active = false;
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

// ==========================================
// ADMIN LIVE SUPPORT CHAT HELPERS
// ==========================================
export function subscribeToAllChats(
  onUpdate: (chats: SupportChatSession[]) => void,
  intervalMs = 5000
): () => void {
  let active = true;
  let timer: number | undefined;

  const poll = async () => {
    if (!active) return;
    if (typeof document !== 'undefined' && document.hidden) {
      timer = window.setTimeout(poll, intervalMs);
      return;
    }
    try {
      const data = await apiRequest<{ chats: SupportChatSession[] }>('/api/chats');
      if (active) onUpdate(data.chats || []);
    } catch {
      // ignore transient errors
    } finally {
      if (active) {
        timer = window.setTimeout(poll, intervalMs);
      }
    }
  };

  poll();

  return () => {
    active = false;
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

export function subscribeToAdminChatMessages(
  chatId: string,
  onUpdate: (messages: ChatMessage[], session: SupportChatSession) => void,
  intervalMs = 4000
): () => void {
  let active = true;
  let timer: number | undefined;

  const poll = async () => {
    if (!active) return;
    if (typeof document !== 'undefined' && document.hidden) {
      timer = window.setTimeout(poll, intervalMs);
      return;
    }
    try {
      const data = await apiRequest<{ messages: ChatMessage[]; session: SupportChatSession }>(
        `/api/chats/${encodeURIComponent(chatId)}/messages`
      );
      if (active) onUpdate(data.messages || [], data.session);
    } catch {
      // ignore transient errors
    } finally {
      if (active) {
        timer = window.setTimeout(poll, intervalMs);
      }
    }
  };

  poll();

  return () => {
    active = false;
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

export async function sendAdminReply(chatId: string, text: string): Promise<ChatMessage> {
  const data = await apiRequest<{ message: ChatMessage }>(`/api/chats/${encodeURIComponent(chatId)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  return data.message;
}

export async function markAdminChatRead(chatId: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/chats/${encodeURIComponent(chatId)}/read`, {
    method: 'POST',
  });
}

export async function updateAdminChatStatus(
  chatId: string,
  status: SupportChatSession['status']
): Promise<SupportChatSession> {
  const data = await apiRequest<{ session: SupportChatSession }>(`/api/chats/${encodeURIComponent(chatId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.session;
}
