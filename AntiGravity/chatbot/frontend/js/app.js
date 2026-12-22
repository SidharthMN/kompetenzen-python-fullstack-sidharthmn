import { APP_CONFIG } from './config.js';
import { state, resetWorkspaceState } from './state.js';
import {
  getActiveSession,
  signInWithEmail,
  signUpWithEmail,
  continueAsGuest,
  signOutUser
} from './auth.js';
import {
  api,
  getN8nWebhookBaseUrl,
  setN8nWebhookBaseUrl,
  getN8nWebhookMethod,
  setN8nWebhookMethod,
  isOfflinePreviewEnabled,
  setOfflinePreviewEnabled
} from './api.js';
import { ui } from './ui.js';
import { validateMessageInput } from './utils.js';

let authMode = 'login';
let renamingConversationId = null;

async function init() {
  ui.applyTheme(state.preferences.theme);
  bindEvents();

  const session = await getActiveSession();
  if (session?.user) {
    await enterWorkspace(session.user);
  } else {
    ui.showAuthView();
  }
}

function handleLogoutCleanup() {
  state.user = null;
  state.profile = null;
  resetWorkspaceState();
  ui.showAuthView();
}

async function enterWorkspace(user) {
  state.user = user;
  ui.showWorkspaceView();
  ui.renderUserProfile();
  ui.setConversationsLoading(true);

  try {
    const [bootstrapData, convData] = await Promise.all([
      api.bootstrapUser(),
      api.listConversations(APP_CONFIG.CONVERSATIONS_PAGE_SIZE, 0)
    ]);

    if (bootstrapData?.profile) state.profile = bootstrapData.profile;
    if (bootstrapData?.preferences) {
      state.preferences = bootstrapData.preferences;
      ui.applyTheme(state.preferences.theme);
    }

    state.conversations = convData?.conversations || [];
    state.conversationsPagination = {
      offset: state.conversations.length,
      hasMore: Boolean(convData?.pagination?.has_more),
      loading: false
    };

    ui.renderUserProfile();
    ui.renderConversationList();
    ui.renderMessages({ scrollToBottom: false });
  } catch (err) {
    ui.showToast(err.message || 'Failed to load workspace data.', 'danger');
  } finally {
    ui.setConversationsLoading(false);
  }
}

function bindEvents() {
  // Auth tab switching
  document.getElementById('auth-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-auth-mode]');
    if (!btn) return;
    authMode = btn.dataset.authMode;
    ui.setAuthMode(authMode);
  });

  // Password visibility toggle
  document.getElementById('toggle-password-btn').addEventListener('click', () => {
    const input = ui.els.authPassword;
    const icon = document.querySelector('#toggle-password-btn i');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    icon.className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
  });

  // Continue as Guest
  document.getElementById('guest-login-btn').addEventListener('click', async () => {
    const res = continueAsGuest();
    await enterWorkspace(res.user);
  });

  // Auth submit
  ui.els.authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = ui.els.authEmail.value.trim();
    const password = ui.els.authPassword.value;
    const displayName = ui.els.authDisplayName.value.trim();

    if (!email || password.length < 8) {
      ui.showAuthAlert('Please enter a valid email and a password of at least 8 characters.');
      return;
    }

    ui.clearAuthAlert();
    ui.setAuthLoading(true);
    try {
      const res = authMode === 'signup'
        ? await signUpWithEmail(email, password, displayName || email.split('@')[0])
        : await signInWithEmail(email, password);
      await enterWorkspace(res.user);
    } catch (err) {
      ui.showAuthAlert(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      ui.setAuthLoading(false);
    }
  });

  // Sidebar collapse & mobile new chat
  document.getElementById('toggle-sidebar-btn').addEventListener('click', () => {
    ui.els.workspaceView.classList.toggle('sidebar-collapsed');
  });

  document.getElementById('new-chat-btn').addEventListener('click', () => {
    startNewChat();
  });

  document.getElementById('sidebar-search-input').addEventListener('input', (e) => {
    state.searchFilter = e.target.value;
    ui.renderConversationList();
  });

  document.getElementById('load-more-convs-btn').addEventListener('click', loadMoreConversations);

  // Conversation list delegated events
  ui.els.conversationList.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    if (action === 'select-conversation') loadConversation(id);
    if (action === 'rename-conversation') openRenameModal(id);
    if (action === 'delete-conversation') confirmDeleteConversation(id);
  });

  // Logout
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await signOutUser();
    handleLogoutCleanup();
  });

  // Quick theme toggle
  document.getElementById('quick-theme-btn').addEventListener('click', async () => {
    const current = document.documentElement.getAttribute('data-bs-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    await changeTheme(next);
  });

  // Settings modal
  document.getElementById('open-settings-btn').addEventListener('click', () => {
    ui.renderUserProfile();
    ui.applyTheme(state.preferences.theme);
    document.getElementById('settings-n8n-url').value = getN8nWebhookBaseUrl();
    document.getElementById('settings-n8n-method').value = getN8nWebhookMethod();
    document.getElementById('settings-offline-preview').checked = isOfflinePreviewEnabled();
    const modal = window.bootstrap.Modal.getOrCreateInstance(document.getElementById('settings-modal'));
    modal.show();
  });

  document.getElementById('backend-settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('settings-n8n-url').value.trim();
    const method = document.getElementById('settings-n8n-method').value;
    const offline = document.getElementById('settings-offline-preview').checked;
    if (url) setN8nWebhookBaseUrl(url);
    setN8nWebhookMethod(method);
    setOfflinePreviewEnabled(offline);
    ui.showToast('Connection settings saved.', 'success');
  });

  document.querySelectorAll('input[name="theme-option"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) changeTheme(e.target.value);
    });
  });

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newName = ui.els.settingsDisplayName.value.trim();
    if (!newName || newName.length > 60) {
      ui.showToast('Display name must be 1 to 60 characters.', 'warning');
      return;
    }
    const data = await api.updateProfile(newName);
    state.profile = data?.profile || { ...state.profile, display_name: newName };
    ui.renderUserProfile();
    ui.showToast('Profile updated.', 'success');
  });

  document.getElementById('clear-history-btn').addEventListener('click', () => {
    ui.openConfirmModal({
      title: 'Clear All Conversations',
      message: 'This will permanently delete all your saved conversations and messages. This action cannot be undone.',
      confirmLabel: 'Clear All',
      onConfirm: async () => {
        await api.clearAllConversations();
        state.conversations = [];
        state.conversationsPagination = { offset: 0, hasMore: false, loading: false };
        startNewChat();
        ui.renderConversationList();
        ui.showToast('All conversation history cleared.', 'success');
      }
    });
  });

  document.getElementById('delete-account-btn').addEventListener('click', () => {
    ui.openConfirmModal({
      title: 'Delete Account Permanently',
      message: 'All your local conversations, messages, profile, and preferences will be permanently erased.',
      confirmLabel: 'Delete Account',
      requireKeyword: 'DELETE',
      onConfirm: async () => {
        await api.deleteAccount();
        const settingsModal = window.bootstrap.Modal.getInstance(document.getElementById('settings-modal'));
        if (settingsModal) settingsModal.hide();
        handleLogoutCleanup();
        ui.showAuthAlert('Your account has been permanently deleted.', 'info');
      }
    });
  });

  // Rename form
  document.getElementById('rename-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!renamingConversationId) return;
    const title = ui.els.renameTitleInput.value.trim();
    if (!title || title.length > 100) return;

    const data = await api.renameConversation(renamingConversationId, title);
    const updated = data?.conversation;
    const idx = state.conversations.findIndex(c => c.id === renamingConversationId);
    if (idx !== -1) {
      state.conversations[idx] = { ...state.conversations[idx], title: updated?.title || title };
    }
    if (state.activeConversationId === renamingConversationId && state.activeConversation) {
      state.activeConversation.title = updated?.title || title;
    }
    ui.renderConversationList();
    ui.renderActiveHeader();
    window.bootstrap.Modal.getInstance(document.getElementById('rename-modal')).hide();
    ui.showToast('Conversation renamed.', 'success');
  });

  // Suggested prompt cards
  document.getElementById('suggested-prompts-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.prompt-card');
    if (!card || state.isGenerating) return;
    const prompt = card.dataset.prompt || '';
    ui.els.messageInput.value = prompt;
    ui.updateComposerState();
    submitNewMessage();
  });

  // Composer input & keyboard handling
  ui.els.messageInput.addEventListener('input', () => ui.updateComposerState());
  ui.els.messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!ui.els.sendBtn.disabled) {
        submitNewMessage();
      }
    }
  });

  document.getElementById('composer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitNewMessage();
  });

  // Load older messages
  document.getElementById('load-older-msgs-btn').addEventListener('click', loadOlderMessages);

  // Error banner buttons
  document.getElementById('dismiss-error-btn').addEventListener('click', () => ui.hideChatError());
  document.getElementById('use-preview-fallback-btn').addEventListener('click', () => {
    setOfflinePreviewEnabled(true);
    ui.showToast('Offline Preview Mode enabled. Retrying...', 'info');
    if (state.lastFailedAction) {
      const retryFn = state.lastFailedAction;
      state.lastFailedAction = null;
      retryFn();
    }
  });
  document.getElementById('retry-last-btn').addEventListener('click', () => {
    if (state.lastFailedAction) {
      const retryFn = state.lastFailedAction;
      state.lastFailedAction = null;
      retryFn();
    }
  });

  // Message thread delegated actions
  ui.els.messageThread.addEventListener('click', async (e) => {
    const copyCodeBtn = e.target.closest('.copy-code-btn');
    if (copyCodeBtn) {
      const codeEl = copyCodeBtn.closest('.code-block-wrapper')?.querySelector('pre code');
      if (codeEl) {
        await copyText(codeEl.textContent, copyCodeBtn, 'Copied!');
      }
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const { action, id } = actionBtn.dataset;

    if (action === 'copy-message') {
      const msg = state.messages.find(m => m.id === id);
      if (msg) await copyText(msg.content, actionBtn);
    } else if (action === 'edit-message' && !state.isGenerating) {
      state.editingMessageId = id;
      ui.renderMessages({ scrollToBottom: false });
      document.getElementById(`edit-textarea-${id}`)?.focus();
    } else if (action === 'cancel-edit') {
      state.editingMessageId = null;
      ui.renderMessages({ scrollToBottom: false });
    } else if (action === 'save-edit' && !state.isGenerating) {
      const textarea = document.getElementById(`edit-textarea-${id}`);
      await submitEditedMessage(id, textarea?.value || '');
    } else if (action === 'regenerate-message' && !state.isGenerating) {
      await regenerateLatestResponse(id);
    } else if (action === 'feedback-up' || action === 'feedback-down') {
      await toggleFeedback(id, action === 'feedback-up' ? 1 : -1);
    }
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      startNewChat();
    } else if (e.key === 'Escape' && state.editingMessageId) {
      state.editingMessageId = null;
      ui.renderMessages({ scrollToBottom: false });
    }
  });
}

function startNewChat() {
  if (state.isGenerating) return;
  state.activeConversationId = null;
  state.activeConversation = null;
  state.messages = [];
  state.messagesHasMore = false;
  state.editingMessageId = null;
  ui.hideChatError();
  ui.renderConversationList();
  ui.renderMessages({ scrollToBottom: false });
  ui.closeMobileSidebar();
  ui.els.messageInput.focus();
}

async function loadConversation(conversationId) {
  if (state.isGenerating || conversationId === state.activeConversationId) {
    ui.closeMobileSidebar();
    return;
  }
  ui.hideChatError();
  state.editingMessageId = null;
  try {
    const data = await api.getConversation(conversationId, APP_CONFIG.MESSAGES_PAGE_SIZE);
    state.activeConversationId = data.conversation.id;
    state.activeConversation = data.conversation;
    state.messages = data.messages || [];
    state.messagesHasMore = Boolean(data.pagination?.has_more);
    ui.renderConversationList();
    ui.renderMessages({ scrollToBottom: true });
    ui.closeMobileSidebar();
  } catch (err) {
    ui.showToast(err.message || 'Failed to load conversation.', 'danger');
  }
}

async function loadOlderMessages() {
  if (!state.activeConversationId || state.messages.length === 0) return;
  const oldestSeq = state.messages[0].sequence_number;
  try {
    const data = await api.getConversation(
      state.activeConversationId,
      APP_CONFIG.MESSAGES_PAGE_SIZE,
      oldestSeq
    );
    const older = data.messages || [];
    state.messages = [...older, ...state.messages];
    state.messagesHasMore = Boolean(data.pagination?.has_more);
    ui.renderMessages({ scrollToBottom: false });
  } catch (err) {
    ui.showToast(err.message || 'Failed to load older messages.', 'danger');
  }
}

async function loadMoreConversations() {
  if (state.conversationsPagination.loading || !state.conversationsPagination.hasMore) return;
  state.conversationsPagination.loading = true;
  try {
    const data = await api.listConversations(
      APP_CONFIG.CONVERSATIONS_PAGE_SIZE,
      state.conversationsPagination.offset
    );
    const nextItems = data?.conversations || [];
    state.conversations = [...state.conversations, ...nextItems];
    state.conversationsPagination.offset += nextItems.length;
    state.conversationsPagination.hasMore = Boolean(data?.pagination?.has_more);
    ui.renderConversationList();
  } catch (err) {
    ui.showToast(err.message || 'Failed to load more conversations.', 'danger');
  } finally {
    state.conversationsPagination.loading = false;
  }
}

function showChatErrorWithOfflineOption(err) {
  const previewBtn = document.getElementById('use-preview-fallback-btn');
  if (previewBtn) {
    previewBtn.classList.toggle('d-none', err?.code !== 'NETWORK_ERROR');
  }
  ui.showChatError(err.message || 'Failed to get AI response.', err.retryable);
}

async function submitNewMessage(overrideText = null) {
  if (state.isGenerating) return;
  const raw = overrideText !== null ? overrideText : ui.els.messageInput.value;
  const check = validateMessageInput(raw, APP_CONFIG.MAX_MESSAGE_LENGTH);
  if (!check.valid) {
    ui.showToast(check.error, 'warning');
    return;
  }

  ui.hideChatError();
  if (overrideText === null) {
    ui.els.messageInput.value = '';
    ui.updateComposerState();
  }

  const tempId = `temp-${Date.now()}`;
  const optimisticUser = {
    id: tempId,
    role: 'user',
    content: check.text,
    is_edited: false,
    created_at: new Date().toISOString()
  };

  state.messages.push(optimisticUser);
  state.isGenerating = true;
  ui.updateComposerState();
  ui.renderMessages({ scrollToBottom: true });

  try {
    const data = await api.sendChatMessage({
      action: 'send',
      conversationId: state.activeConversationId,
      content: check.text
    });

    state.messages = state.messages.filter(m => m.id !== tempId);
    state.messages.push(data.user_message, data.assistant_message);
    state.activeConversationId = data.conversation.id;
    state.activeConversation = data.conversation;
    upsertSidebarConversation(data.conversation);
  } catch (err) {
    state.messages = state.messages.filter(m => m.id !== tempId);
    if (overrideText === null) {
      ui.els.messageInput.value = check.text;
    }
    state.lastFailedAction = () => submitNewMessage(check.text);
    showChatErrorWithOfflineOption(err);
  } finally {
    state.isGenerating = false;
    ui.updateComposerState();
    ui.renderConversationList();
    ui.renderMessages({ scrollToBottom: true });
  }
}

async function submitEditedMessage(messageId, rawText) {
  const check = validateMessageInput(rawText, APP_CONFIG.MAX_MESSAGE_LENGTH);
  if (!check.valid) {
    ui.showToast(check.error, 'warning');
    return;
  }

  const idx = state.messages.findIndex(m => m.id === messageId);
  if (idx === -1) return;

  const previousMessages = [...state.messages];
  state.editingMessageId = null;
  state.messages = state.messages.slice(0, idx + 1).map((m, i) =>
    i === idx ? { ...m, content: check.text, is_edited: true } : m
  );
  state.isGenerating = true;
  ui.hideChatError();
  ui.updateComposerState();
  ui.renderMessages({ scrollToBottom: true });

  try {
    const data = await api.sendChatMessage({
      action: 'edit',
      conversationId: state.activeConversationId,
      messageId,
      content: check.text
    });
    state.messages[idx] = data.user_message;
    state.messages.push(data.assistant_message);
    state.activeConversation = data.conversation;
    upsertSidebarConversation(data.conversation);
  } catch (err) {
    state.messages = previousMessages;
    state.lastFailedAction = () => submitEditedMessage(messageId, check.text);
    showChatErrorWithOfflineOption(err);
  } finally {
    state.isGenerating = false;
    ui.updateComposerState();
    ui.renderConversationList();
    ui.renderMessages({ scrollToBottom: true });
  }
}

async function regenerateLatestResponse(messageId) {
  const idx = state.messages.findIndex(m => m.id === messageId);
  if (idx === -1) return;

  const previousMessages = [...state.messages];
  state.messages = state.messages.slice(0, idx);
  state.isGenerating = true;
  ui.hideChatError();
  ui.updateComposerState();
  ui.renderMessages({ scrollToBottom: true });

  try {
    const data = await api.sendChatMessage({
      action: 'regenerate',
      conversationId: state.activeConversationId,
      messageId
    });
    state.messages.push(data.assistant_message);
    state.activeConversation = data.conversation;
    upsertSidebarConversation(data.conversation);
  } catch (err) {
    state.messages = previousMessages;
    state.lastFailedAction = () => regenerateLatestResponse(messageId);
    showChatErrorWithOfflineOption(err);
  } finally {
    state.isGenerating = false;
    ui.updateComposerState();
    ui.renderConversationList();
    ui.renderMessages({ scrollToBottom: true });
  }
}

async function toggleFeedback(messageId, clickedRating) {
  const msg = state.messages.find(m => m.id === messageId);
  if (!msg) return;
  const nextRating = msg.feedback === clickedRating ? 0 : clickedRating;
  const prevFeedback = msg.feedback;
  msg.feedback = nextRating === 0 ? null : nextRating;
  ui.renderMessages({ scrollToBottom: false });

  try {
    await api.submitFeedback(messageId, nextRating);
  } catch (err) {
    msg.feedback = prevFeedback;
    ui.renderMessages({ scrollToBottom: false });
    ui.showToast(err.message || 'Failed to save feedback.', 'danger');
  }
}

function openRenameModal(conversationId) {
  const conv = state.conversations.find(c => c.id === conversationId);
  if (!conv) return;
  renamingConversationId = conversationId;
  ui.els.renameTitleInput.value = conv.title;
  const modal = window.bootstrap.Modal.getOrCreateInstance(document.getElementById('rename-modal'));
  modal.show();
  setTimeout(() => ui.els.renameTitleInput.focus(), 200);
}

function confirmDeleteConversation(conversationId) {
  const conv = state.conversations.find(c => c.id === conversationId);
  ui.openConfirmModal({
    title: 'Delete Conversation',
    message: `Delete "${conv?.title || 'this conversation'}"? All messages in it will be permanently removed.`,
    confirmLabel: 'Delete',
    onConfirm: async () => {
      await api.deleteConversation(conversationId);
      state.conversations = state.conversations.filter(c => c.id !== conversationId);
      if (state.activeConversationId === conversationId) {
        startNewChat();
      } else {
        ui.renderConversationList();
      }
      ui.showToast('Conversation deleted.', 'success');
    }
  });
}

async function changeTheme(theme) {
  state.preferences.theme = theme;
  ui.applyTheme(theme);
  try {
    await api.updatePreferences(theme);
  } catch (_) {}
}

function upsertSidebarConversation(conv) {
  const without = state.conversations.filter(c => c.id !== conv.id);
  state.conversations = [conv, ...without];
}

async function copyText(text, btnEl = null, label = null) {
  try {
    await navigator.clipboard.writeText(text);
    if (btnEl) {
      const original = btnEl.innerHTML;
      btnEl.innerHTML = label ? `<i class="bi bi-check2 me-1"></i>${label}` : '<i class="bi bi-check2 text-success"></i>';
      setTimeout(() => { btnEl.innerHTML = original; }, 1600);
    } else {
      ui.showToast('Copied to clipboard.', 'success');
    }
  } catch (_) {
    ui.showToast('Clipboard permission denied.', 'warning');
  }
}

init();
