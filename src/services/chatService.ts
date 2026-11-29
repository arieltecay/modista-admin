import { apiClient } from './config/apiClient';

export const getChats = () => apiClient.get('/chat');
/** `markRead: false` is a background refresh: the API returns the messages without marking them as read. */
export const getMessages = (platform: string, platformId: string, options?: { markRead: false }) =>
  options ? apiClient.get(`/chat/${platform}/${platformId}`, { params: options }) : apiClient.get(`/chat/${platform}/${platformId}`);
export const sendMessage = (platform: string, platformId: string, body: string) => 
  apiClient.post(`/chat/${platform}/${platformId}/messages`, { body });

export const markAllAsRead = () => apiClient.post('/chat/read-all');

/** Who answers a conversation: `human` keeps the bot quiet for 12 h; `bot` gives it back. WhatsApp only for now. */
export const getControl = (platform: string, platformId: string) =>
  apiClient.get(`/chat/${platform}/${encodeURIComponent(platformId)}/control`);
export const setControl = (platform: string, platformId: string, mode: 'bot' | 'human') =>
  apiClient.put(`/chat/${platform}/${encodeURIComponent(platformId)}/control`, { mode });
export const deleteMessage = (messageId: string) => apiClient.delete(`/chat/messages/${messageId}`);
export const clearChat = (platform: string, platformId: string) => apiClient.delete(`/chat/${platform}/${platformId}/clear`);

// WhatsApp Templates
export const getTemplates = () => apiClient.get('/notifications/whatsapp/templates');
/** Body Meta needs to create a template. */
export interface TemplatePayload {
  name: string;
  category: string;
  language: string;
  components: { type: string; text: string }[];
}

/** Test send. `languageCode` was already sent; the API defaults it to es_AR. */
export interface TestTemplatePayload {
  to: string;
  templateName: string;
  components: unknown[];
  languageCode?: string;
}

export const createTemplate = (data: TemplatePayload) => apiClient.post('/notifications/whatsapp/templates', data);
export const deleteTemplate = (name: string) => apiClient.delete(`/notifications/whatsapp/templates/${name}`);
export const sendTestTemplate = (data: TestTemplatePayload) =>
  apiClient.post('/notifications/whatsapp/templates/test', data);
