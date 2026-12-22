/**
 * Public Frontend Configuration
 * NEVER place GEMINI_API_KEY or backend secrets in this file.
 */
export const APP_CONFIG = {
  APP_NAME: 'AetherChat',
  APP_VERSION: '1.0.0',
  DEFAULT_MODEL: 'gemini-2.5-flash',
  N8N_CHAT_WEBHOOK_URL: 'http://localhost:5678/webhook/a2619544-e003-4001-b0a9-0d95f8c4a903',
  MAX_MESSAGE_LENGTH: 8000,
  CHAT_TIMEOUT_MS: 55000,
  CONVERSATIONS_PAGE_SIZE: 30,
  MESSAGES_PAGE_SIZE: 50
};
