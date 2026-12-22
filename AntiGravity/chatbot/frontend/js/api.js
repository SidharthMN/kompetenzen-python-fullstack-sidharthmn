import { APP_CONFIG } from './config.js';
import { state } from './state.js';
import { deleteLocalUserAccount } from './auth.js';

const N8N_URL_OVERRIDE_KEY = 'aether_n8n_chat_url';
const N8N_METHOD_KEY = 'aether_n8n_method';
const OFFLINE_PREVIEW_KEY = 'aether_offline_preview';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', retryable = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export function getN8nWebhookBaseUrl() {
  return (localStorage.getItem(N8N_URL_OVERRIDE_KEY) || APP_CONFIG.N8N_CHAT_WEBHOOK_URL).trim();
}

export function setN8nWebhookBaseUrl(url) {
  localStorage.setItem(N8N_URL_OVERRIDE_KEY, url.trim());
}

export function getN8nWebhookMethod() {
  const m = (localStorage.getItem(N8N_METHOD_KEY) || 'POST').toUpperCase();
  return m === 'GET' ? 'GET' : 'POST';
}

export function setN8nWebhookMethod(method) {
  localStorage.setItem(N8N_METHOD_KEY, method === 'GET' ? 'GET' : 'POST');
}

export function isOfflinePreviewEnabled() {
  return localStorage.getItem(OFFLINE_PREVIEW_KEY) === 'true';
}

export function setOfflinePreviewEnabled(enabled) {
  localStorage.setItem(OFFLINE_PREVIEW_KEY, enabled ? 'true' : 'false');
}

function getWorkspaceKey() {
  const uid = state.user?.id || 'guest-local';
  return `aether_workspace_${uid}`;
}

function readWorkspace() {
  try {
    const raw = localStorage.getItem(getWorkspaceKey());
    if (raw) return JSON.parse(raw);
  } catch (_) {}

  return {
    profile: {
      id: state.user?.id || 'guest-local',
      email: state.user?.email || 'guest@aetherchat.local',
      display_name: state.user?.display_name || 'Guest User'
    },
    preferences: {
      theme: localStorage.getItem('aether_theme') || 'system',
      preferred_model: APP_CONFIG.DEFAULT_MODEL
    },
    conversations: [],
    messagesByConv: {}
  };
}

function writeWorkspace(ws) {
  localStorage.setItem(getWorkspaceKey(), JSON.stringify(ws));
}

function generateTitle(text) {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>~[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'New Conversation';
  if (cleaned.length <= 60) return cleaned;
  const cut = cleaned.slice(0, 57);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim() + '...';
}

function generateOfflinePreviewReply(prompt) {
  return [
    `### Offline Preview Response`,
    ``,
    `You asked: **${prompt.slice(0, 120)}${prompt.length > 120 ? '...' : ''}**`,
    ``,
    `\`\`\`javascript`,
    `// Example ES6+ function`,
    `export async function greet(name) {`,
    `  return \`Hello, \${name}!\`;`,
    `}`,
    `\`\`\``,
    ``,
    `> *Offline Preview Mode is active. Disable it in **Settings -> Backend & Info** when your n8n webhook (\`${getN8nWebhookBaseUrl()}\`) is running.*`
  ].join('\n');
}

function extractAssistantReply(rawJson) {
  const payload = Array.isArray(rawJson) ? rawJson[0] : rawJson;
  if (!payload) return null;
  if (typeof payload === 'string') return { content: payload };

  const data = payload.data && typeof payload.data === 'object' ? payload.data : payload;
  const geminiParts = data.candidates?.[0]?.content?.parts;
  const geminiText = Array.isArray(geminiParts)
    ? geminiParts.map(p => p.text || '').join('').trim()
    : '';

  const text =
    data.content ||
    data.output ||
    data.reply ||
    data.response ||
    data.text ||
    data.message ||
    geminiText ||
    '';

  if (typeof text !== 'string' || !text.trim()) return null;
  return {
    content: text,
    model_used: data.model_used || null,
    finish_reason: data.finish_reason || 'STOP',
    token_count: data.token_count || null,
    created_at: data.created_at || new Date().toISOString()
  };
}

async function callN8nChatWebhook({ action, conversationId, history, content, modelId }) {
  if (isOfflinePreviewEnabled()) {
    await new Promise(r => setTimeout(r, 400));
    const lastPrompt = content || history[history.length - 1]?.content || 'Hello';
    return {
      content: generateOfflinePreviewReply(lastPrompt),
      model_used: `${modelId} (preview)`,
      finish_reason: 'STOP',
      token_count: null,
      created_at: new Date().toISOString()
    };
  }

  const webhookUrl = getN8nWebhookBaseUrl();
  const method = getN8nWebhookMethod();
  const effectiveMessage = content || history[history.length - 1]?.content || '';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), APP_CONFIG.CHAT_TIMEOUT_MS);

  let response;
  try {
    if (method === 'GET') {
      const qs = new URLSearchParams({
        action,
        conversation_id: conversationId || '',
        sessionId: conversationId || 'new-session',
        model_id: modelId,
        message: effectiveMessage,
        content: effectiveMessage,
        chatInput: effectiveMessage,
        history: JSON.stringify(history)
      });
      const sep = webhookUrl.includes('?') ? '&' : '?';
      response = await fetch(`${webhookUrl}${sep}${qs.toString()}`, {
        method: 'GET',
        signal: controller.signal
      });
    } else {
      response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          conversation_id: conversationId,
          sessionId: conversationId || 'new-session',
          model_id: modelId,
          history,
          message: effectiveMessage,
          content: effectiveMessage,
          chatInput: effectiveMessage
        }),
        signal: controller.signal
      });
    }
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new ApiError('The AI request timed out. Please try again.', {
        status: 504,
        code: 'AI_TIMEOUT',
        retryable: true
      });
    }
    throw new ApiError(
      `Unable to reach n8n webhook at ${webhookUrl}. In n8n, turn the workflow Active toggle ON (top-right), verify HTTP Method (${method}) & CORS Allowed Origins ('*'), or switch to Offline Preview.`,
      {
        status: 0,
        code: 'NETWORK_ERROR',
        retryable: true
      }
    );
  } finally {
    clearTimeout(timer);
  }

  const rawText = await response.text();
  let json = null;
  try {
    json = rawText ? JSON.parse(rawText) : null;
  } catch (_) {
    json = rawText ? { content: rawText } : null;
  }

  if (!response.ok || (json && json.success === false)) {
    const errObj = json?.error || {};
    throw new ApiError(
      errObj.message || `n8n webhook returned status ${response.status}`,
      {
        status: response.status,
        code: errObj.code || 'INTERNAL_ERROR',
        retryable: Boolean(errObj.retryable ?? response.status >= 500)
      }
    );
  }

  const extracted = extractAssistantReply(json);
  if (!extracted) {
    throw new ApiError('Invalid response format received from n8n.', {
      status: 502,
      code: 'UPSTREAM_UNAVAILABLE',
      retryable: true
    });
  }
  return extracted;
}

export const api = {
  async bootstrapUser() {
    const ws = readWorkspace();
    ws.profile = {
      ...ws.profile,
      id: state.user?.id || ws.profile.id,
      email: state.user?.email || ws.profile.email,
      display_name: ws.profile.display_name || state.user?.display_name || 'User'
    };
    writeWorkspace(ws);
    return { profile: ws.profile, preferences: ws.preferences };
  },

  async updateProfile(displayName) {
    const ws = readWorkspace();
    ws.profile.display_name = displayName;
    writeWorkspace(ws);
    return { profile: ws.profile };
  },

  async updatePreferences(theme) {
    const ws = readWorkspace();
    ws.preferences.theme = theme;
    writeWorkspace(ws);
    return { preferences: ws.preferences };
  },

  async clearAllConversations() {
    const ws = readWorkspace();
    ws.conversations = [];
    ws.messagesByConv = {};
    writeWorkspace(ws);
    return { cleared: true };
  },

  async deleteAccount() {
    deleteLocalUserAccount(state.user);
    return { account_deleted: true };
  },

  async listConversations(limit = APP_CONFIG.CONVERSATIONS_PAGE_SIZE, offset = 0) {
    const ws = readWorkspace();
    const sorted = [...ws.conversations].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
    const slice = sorted.slice(offset, offset + limit);
    return {
      conversations: slice,
      pagination: { limit, offset, has_more: offset + limit < sorted.length }
    };
  },

  async getConversation(conversationId, limit = APP_CONFIG.MESSAGES_PAGE_SIZE, beforeSeq = null) {
    const ws = readWorkspace();
    const conv = ws.conversations.find(c => c.id === conversationId);
    if (!conv) {
      throw new ApiError('This conversation could not be found.', {
        status: 404,
        code: 'NOT_FOUND',
        retryable: false
      });
    }
    const active = (ws.messagesByConv[conversationId] || []).filter(m => m.is_active !== false);
    const filtered = beforeSeq ? active.filter(m => m.sequence_number < beforeSeq) : active;
    const startIdx = Math.max(0, filtered.length - limit);
    return {
      conversation: conv,
      messages: filtered.slice(startIdx),
      pagination: { limit, has_more: startIdx > 0 }
    };
  },

  async renameConversation(conversationId, title) {
    const ws = readWorkspace();
    const conv = ws.conversations.find(c => c.id === conversationId);
    if (!conv) throw new ApiError('Conversation not found.', { status: 404, code: 'NOT_FOUND' });
    conv.title = title;
    conv.updated_at = new Date().toISOString();
    writeWorkspace(ws);
    return { conversation: conv };
  },

  async deleteConversation(conversationId) {
    const ws = readWorkspace();
    ws.conversations = ws.conversations.filter(c => c.id !== conversationId);
    delete ws.messagesByConv[conversationId];
    writeWorkspace(ws);
    return { deleted_id: conversationId };
  },

  async sendChatMessage({ action = 'send', conversationId = null, messageId = null, content = '' }) {
    const ws = readWorkspace();
    const existingConv = conversationId ? ws.conversations.find(c => c.id === conversationId) : null;
    if (conversationId && !existingConv) {
      throw new ApiError('Conversation not found.', { status: 404, code: 'NOT_FOUND' });
    }

    const allMsgs = existingConv ? (ws.messagesByConv[existingConv.id] || []) : [];
    const activeMsgs = allMsgs.filter(m => m.is_active !== false);
    let contextMsgs = activeMsgs;

    if (action === 'edit') {
      const target = activeMsgs.find(m => m.id === messageId && m.role === 'user');
      if (!target) throw new ApiError('Editable message not found.', { status: 404, code: 'NOT_FOUND' });
      contextMsgs = activeMsgs.filter(m => m.sequence_number < target.sequence_number);
    } else if (action === 'regenerate') {
      const last = activeMsgs[activeMsgs.length - 1];
      if (!last || last.id !== messageId || last.role !== 'assistant') {
        throw new ApiError('Only the latest AI response can be regenerated.', { status: 400, code: 'INVALID_INPUT' });
      }
      contextMsgs = activeMsgs.slice(0, -1);
    }

    const modelId = existingConv?.model_id || ws.preferences.preferred_model || APP_CONFIG.DEFAULT_MODEL;
    const historyPayload = contextMsgs.slice(-20).map(m => ({ role: m.role, content: m.content }));

    const aiReply = await callN8nChatWebhook({
      action,
      conversationId: existingConv?.id || null,
      history: historyPayload,
      content,
      modelId
    });

    const now = new Date().toISOString();
    let conversation = existingConv;
    if (!conversation) {
      conversation = {
        id: crypto.randomUUID(),
        title: generateTitle(content),
        model_id: modelId,
        created_at: now,
        updated_at: now
      };
      ws.conversations.unshift(conversation);
      ws.messagesByConv[conversation.id] = [];
    } else {
      conversation.updated_at = now;
    }

    const convMsgs = ws.messagesByConv[conversation.id];
    let seq = (convMsgs[convMsgs.length - 1]?.sequence_number || 0) + 1;
    let userMessage = null;

    if (action === 'send') {
      userMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        sequence_number: seq,
        is_active: true,
        is_edited: false,
        created_at: now
      };
      convMsgs.push(userMessage);
      seq += 1;
    } else if (action === 'edit') {
      const target = convMsgs.find(m => m.id === messageId);
      target.content = content;
      target.is_edited = true;
      target.edited_at = now;
      userMessage = target;
      for (const m of convMsgs) {
        if (m.sequence_number > target.sequence_number) m.is_active = false;
      }
    } else if (action === 'regenerate') {
      const target = convMsgs.find(m => m.id === messageId);
      if (target) target.is_active = false;
    }

    const assistantMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: aiReply.content,
      sequence_number: seq,
      is_active: true,
      model_used: aiReply.model_used || modelId,
      finish_reason: aiReply.finish_reason || 'STOP',
      token_count: aiReply.token_count || null,
      feedback: null,
      created_at: aiReply.created_at || new Date().toISOString()
    };
    convMsgs.push(assistantMessage);
    writeWorkspace(ws);

    return { conversation, user_message: userMessage, assistant_message: assistantMessage };
  },

  async submitFeedback(messageId, rating) {
    const ws = readWorkspace();
    const nextVal = rating === 0 ? null : rating;
    for (const msgs of Object.values(ws.messagesByConv)) {
      const msg = msgs.find(m => m.id === messageId);
      if (msg) {
        msg.feedback = nextVal;
        writeWorkspace(ws);
        return { message_id: messageId, rating: nextVal };
      }
    }
    throw new ApiError('Message not found.', { status: 404, code: 'NOT_FOUND' });
  }
};
