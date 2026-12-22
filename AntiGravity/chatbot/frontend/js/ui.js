import { state } from './state.js';
import { renderSafeMarkdown } from './markdown.js';
import { escapeHtml, formatTimestamp, getInitials, groupConversationsByDate } from './utils.js';

const els = {
  authView: document.getElementById('auth-view'),
  workspaceView: document.getElementById('workspace-view'),
  authAlert: document.getElementById('auth-alert'),
  authForm: document.getElementById('auth-form'),
  authNameGroup: document.getElementById('auth-name-group'),
  authDisplayName: document.getElementById('auth-display-name'),
  authEmail: document.getElementById('auth-email'),
  authPassword: document.getElementById('auth-password'),
  passwordHint: document.getElementById('password-hint'),
  authSubmitBtn: document.getElementById('auth-submit-btn'),
  tabLoginBtn: document.getElementById('tab-login-btn'),
  tabSignupBtn: document.getElementById('tab-signup-btn'),

  sidebarDrawer: document.getElementById('sidebar-drawer'),
  conversationList: document.getElementById('conversation-list'),
  conversationEmpty: document.getElementById('conversation-empty'),
  conversationLoading: document.getElementById('conversation-loading'),
  loadMoreConvsBtn: document.getElementById('load-more-convs-btn'),
  sidebarUserAvatar: document.getElementById('sidebar-user-avatar'),
  sidebarUserName: document.getElementById('sidebar-user-name'),

  activeChatTitle: document.getElementById('active-chat-title'),
  activeModelBadge: document.getElementById('active-model-badge'),
  quickThemeBtn: document.getElementById('quick-theme-btn'),
  chatViewport: document.getElementById('chat-viewport'),
  loadOlderMsgsWrap: document.getElementById('load-older-msgs-wrap'),
  welcomeScreen: document.getElementById('welcome-screen'),
  messageThread: document.getElementById('message-thread'),
  chatErrorBanner: document.getElementById('chat-error-banner'),
  chatErrorText: document.getElementById('chat-error-text'),

  messageInput: document.getElementById('message-input'),
  charCounter: document.getElementById('char-counter'),
  sendBtn: document.getElementById('send-btn'),

  settingsEmail: document.getElementById('settings-email'),
  settingsDisplayName: document.getElementById('settings-display-name'),
  renameTitleInput: document.getElementById('rename-title-input'),
  toastContainer: document.getElementById('toast-container')
};

export const ui = {
  els,

  showAuthView() {
    els.workspaceView.classList.add('d-none');
    els.authView.classList.remove('d-none');
  },

  showWorkspaceView() {
    els.authView.classList.add('d-none');
    els.workspaceView.classList.remove('d-none');
  },

  setAuthMode(mode) {
    const isSignup = mode === 'signup';
    els.tabLoginBtn.classList.toggle('active', !isSignup);
    els.tabSignupBtn.classList.toggle('active', isSignup);
    els.tabLoginBtn.setAttribute('aria-selected', String(!isSignup));
    els.tabSignupBtn.setAttribute('aria-selected', String(isSignup));
    els.authNameGroup.classList.toggle('d-none', !isSignup);
    els.passwordHint.classList.toggle('d-none', !isSignup);
    els.authPassword.setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
    els.authSubmitBtn.querySelector('.btn-label').textContent = isSignup ? 'Create Account' : 'Sign In';
    this.clearAuthAlert();
  },

  setAuthLoading(loading) {
    els.authSubmitBtn.disabled = loading;
    els.authSubmitBtn.querySelector('.spinner-border').classList.toggle('d-none', !loading);
  },

  showAuthAlert(message, type = 'danger') {
    els.authAlert.className = `alert alert-${type} small py-2 px-3`;
    els.authAlert.textContent = message;
  },

  clearAuthAlert() {
    els.authAlert.className = 'alert d-none small py-2 px-3';
    els.authAlert.textContent = '';
  },

  applyTheme(themePreference) {
    const pref = ['light', 'dark', 'system'].includes(themePreference) ? themePreference : 'system';
    localStorage.setItem('aether_theme', pref);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved = pref === 'system' ? (prefersDark ? 'dark' : 'light') : pref;
    document.documentElement.setAttribute('data-bs-theme', resolved);

    const icon = els.quickThemeBtn.querySelector('i');
    if (icon) {
      icon.className = resolved === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
    }

    const radio = document.getElementById(`theme-${pref}`);
    if (radio) radio.checked = true;
  },

  renderUserProfile() {
    const name = state.profile?.display_name || state.user?.email?.split('@')[0] || 'User';
    const email = state.profile?.email || state.user?.email || '';
    els.sidebarUserName.textContent = name;
    els.sidebarUserAvatar.textContent = getInitials(name);
    els.settingsEmail.value = email;
    els.settingsDisplayName.value = name;
  },

  setConversationsLoading(loading) {
    els.conversationLoading.classList.toggle('d-none', !loading);
  },

  renderConversationList() {
    const filter = state.searchFilter.trim().toLowerCase();
    const filtered = filter
      ? state.conversations.filter(c => (c.title || '').toLowerCase().includes(filter))
      : state.conversations;

    els.conversationList.innerHTML = '';
    els.conversationEmpty.classList.toggle('d-none', filtered.length > 0 || state.conversationsPagination.loading);
    els.loadMoreConvsBtn.classList.toggle('d-none', !state.conversationsPagination.hasMore || Boolean(filter));

    const grouped = groupConversationsByDate(filtered);
    for (const [groupLabel, items] of grouped) {
      const heading = document.createElement('div');
      heading.className = 'conv-group-label';
      heading.textContent = groupLabel;
      els.conversationList.appendChild(heading);

      for (const conv of items) {
        const row = document.createElement('div');
        row.className = `conv-item ${conv.id === state.activeConversationId ? 'active' : ''}`;
        row.setAttribute('role', 'listitem');
        row.dataset.conversationId = conv.id;

        const selectBtn = document.createElement('button');
        selectBtn.type = 'button';
        selectBtn.className = 'conv-select-btn';
        selectBtn.textContent = conv.title || 'New Conversation';
        selectBtn.title = conv.title || 'New Conversation';
        selectBtn.dataset.action = 'select-conversation';
        selectBtn.dataset.id = conv.id;

        const dropdown = document.createElement('div');
        dropdown.className = 'dropdown flex-shrink-0';
        dropdown.innerHTML = `
          <button class="btn btn-sm btn-icon conv-actions-btn" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Conversation actions">
            <i class="bi bi-three-dots"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow-sm">
            <li><button class="dropdown-item small" type="button" data-action="rename-conversation" data-id="${escapeHtml(conv.id)}"><i class="bi bi-pencil me-2"></i>Rename</button></li>
            <li><button class="dropdown-item small text-danger" type="button" data-action="delete-conversation" data-id="${escapeHtml(conv.id)}"><i class="bi bi-trash me-2"></i>Delete</button></li>
          </ul>
        `;

        row.appendChild(selectBtn);
        row.appendChild(dropdown);
        els.conversationList.appendChild(row);
      }
    }
  },

  renderActiveHeader() {
    const title = state.activeConversation?.title || 'New Conversation';
    els.activeChatTitle.textContent = title;
  },

  renderMessages({ scrollToBottom = true } = {}) {
    this.renderActiveHeader();
    els.loadOlderMsgsWrap.classList.toggle('d-none', !state.messagesHasMore);

    const hasMessages = state.messages.length > 0 || state.isGenerating;
    els.welcomeScreen.classList.toggle('d-none', hasMessages);
    els.messageThread.classList.toggle('d-none', !hasMessages);

    els.messageThread.innerHTML = '';

    const lastAssistantIndex = [...state.messages]
      .reverse()
      .findIndex(m => m.role === 'assistant');
    const latestAssistantId = lastAssistantIndex !== -1
      ? state.messages[state.messages.length - 1 - lastAssistantIndex].id
      : null;

    for (const msg of state.messages) {
      if (msg.role === 'user') {
        els.messageThread.appendChild(this.createUserMessageNode(msg));
      } else if (msg.role === 'assistant') {
        els.messageThread.appendChild(
          this.createAssistantMessageNode(msg, msg.id === latestAssistantId)
        );
      }
    }

    if (state.isGenerating) {
      els.messageThread.appendChild(this.createTypingIndicatorNode());
    }

    if (scrollToBottom) {
      this.scrollToBottom();
    }
  },

  createUserMessageNode(msg) {
    const row = document.createElement('div');
    row.className = 'msg-row user-row';
    row.dataset.messageId = msg.id;

    if (state.editingMessageId === msg.id) {
      const editBox = document.createElement('div');
      editBox.className = 'edit-msg-box';

      const textarea = document.createElement('textarea');
      textarea.className = 'form-control form-control-sm border-0 bg-transparent shadow-none mb-2';
      textarea.rows = 3;
      textarea.maxLength = 8000;
      textarea.value = msg.content;
      textarea.id = `edit-textarea-${msg.id}`;

      const actions = document.createElement('div');
      actions.className = 'd-flex justify-content-end gap-2';
      actions.innerHTML = `
        <button type="button" class="btn btn-sm btn-outline-secondary" data-action="cancel-edit">Cancel</button>
        <button type="button" class="btn btn-sm btn-primary" data-action="save-edit" data-id="${escapeHtml(msg.id)}">Save &amp; Submit</button>
      `;

      editBox.appendChild(textarea);
      editBox.appendChild(actions);
      row.appendChild(editBox);
      return row;
    }

    const bubble = document.createElement('div');
    bubble.className = 'user-bubble';
    bubble.textContent = msg.content; // Safe textContent (never innerHTML)

    const meta = document.createElement('div');
    meta.className = 'msg-meta-bar';
    const timeText = formatTimestamp(msg.created_at);
    const editedBadge = msg.is_edited ? '<span class="fst-italic">(edited)</span>' : '';
    meta.innerHTML = `
      <span>${escapeHtml(timeText)}</span>
      ${editedBadge}
      ${msg.id && !String(msg.id).startsWith('temp-') ? `<button type="button" class="msg-action-btn" data-action="edit-message" data-id="${escapeHtml(msg.id)}" title="Edit message" aria-label="Edit message"><i class="bi bi-pencil"></i></button>` : ''}
    `;

    row.appendChild(bubble);
    row.appendChild(meta);
    return row;
  },

  createAssistantMessageNode(msg, isLatest) {
    const row = document.createElement('div');
    row.className = 'msg-row assistant-row';
    row.dataset.messageId = msg.id;

    const wrap = document.createElement('div');
    wrap.className = 'assistant-wrap';

    const avatar = document.createElement('div');
    avatar.className = 'assistant-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.innerHTML = '<i class="bi bi-stars"></i>';

    const bodyCol = document.createElement('div');
    bodyCol.className = 'assistant-body';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'markdown-content';
    contentDiv.innerHTML = renderSafeMarkdown(msg.content);

    const meta = document.createElement('div');
    meta.className = 'msg-meta-bar flex-wrap';
    const timeText = formatTimestamp(msg.created_at);
    const upActive = msg.feedback === 1 ? 'active-up' : '';
    const downActive = msg.feedback === -1 ? 'active-down' : '';

    meta.innerHTML = `
      <span class="me-1">${escapeHtml(timeText)}</span>
      <button type="button" class="msg-action-btn" data-action="copy-message" data-id="${escapeHtml(msg.id)}" title="Copy response" aria-label="Copy response">
        <i class="bi bi-clipboard"></i>
      </button>
      ${isLatest ? `
      <button type="button" class="msg-action-btn" data-action="regenerate-message" data-id="${escapeHtml(msg.id)}" title="Regenerate response" aria-label="Regenerate response">
        <i class="bi bi-arrow-clockwise"></i>
      </button>` : ''}
      <button type="button" class="msg-action-btn ${upActive}" data-action="feedback-up" data-id="${escapeHtml(msg.id)}" title="Helpful" aria-label="Thumbs up">
        <i class="bi bi-hand-thumbs-up${msg.feedback === 1 ? '-fill' : ''}"></i>
      </button>
      <button type="button" class="msg-action-btn ${downActive}" data-action="feedback-down" data-id="${escapeHtml(msg.id)}" title="Not helpful" aria-label="Thumbs down">
        <i class="bi bi-hand-thumbs-down${msg.feedback === -1 ? '-fill' : ''}"></i>
      </button>
    `;

    bodyCol.appendChild(contentDiv);
    bodyCol.appendChild(meta);
    wrap.appendChild(avatar);
    wrap.appendChild(bodyCol);
    row.appendChild(wrap);
    return row;
  },

  createTypingIndicatorNode() {
    const row = document.createElement('div');
    row.className = 'msg-row assistant-row';
    row.id = 'typing-indicator-row';
    row.innerHTML = `
      <div class="assistant-wrap">
        <div class="assistant-avatar" aria-hidden="true"><i class="bi bi-stars"></i></div>
        <div class="assistant-body">
          <div class="typing-dots" aria-label="AI is generating a response">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    `;
    return row;
  },

  showChatError(message, retryable = true) {
    els.chatErrorText.textContent = message;
    document.getElementById('retry-last-btn').classList.toggle('d-none', !retryable);
    els.chatErrorBanner.classList.remove('d-none');
    this.scrollToBottom();
  },

  hideChatError() {
    els.chatErrorBanner.classList.add('d-none');
    els.chatErrorText.textContent = '';
  },

  updateComposerState() {
    const val = els.messageInput.value;
    const trimmed = val.trim();
    els.sendBtn.disabled = state.isGenerating || trimmed.length === 0 || trimmed.length > 8000;

    if (val.length > 6000) {
      els.charCounter.classList.remove('d-none');
      els.charCounter.textContent = `${val.length}/8000`;
    } else {
      els.charCounter.classList.add('d-none');
    }

    // Auto-resize textarea cleanly
    els.messageInput.style.height = 'auto';
    els.messageInput.style.height = `${Math.min(els.messageInput.scrollHeight, 200)}px`;
  },

  scrollToBottom() {
    requestAnimationFrame(() => {
      els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
    });
  },

  closeMobileSidebar() {
    if (window.innerWidth < 992 && window.bootstrap?.Offcanvas) {
      const instance = window.bootstrap.Offcanvas.getInstance(els.sidebarDrawer);
      if (instance) instance.hide();
    }
  },

  showToast(message, variant = 'dark') {
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-bg-${variant} border-0`;
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body small">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    els.toastContainer.appendChild(toastEl);
    const toast = new window.bootstrap.Toast(toastEl, { delay: 2600 });
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    toast.show();
  },

  openConfirmModal({ title, message, confirmLabel = 'Confirm', confirmVariant = 'danger', requireKeyword = null, onConfirm }) {
    const modalEl = document.getElementById('confirm-modal');
    const titleEl = document.getElementById('confirm-modal-title');
    const msgEl = document.getElementById('confirm-modal-message');
    const kwWrap = document.getElementById('confirm-keyword-wrap');
    const kwLabel = document.getElementById('confirm-keyword-label');
    const kwInput = document.getElementById('confirm-keyword-input');
    const submitBtn = document.getElementById('confirm-modal-submit');

    titleEl.textContent = title;
    msgEl.textContent = message;
    submitBtn.textContent = confirmLabel;
    submitBtn.className = `btn btn-${confirmVariant} btn-sm`;

    if (requireKeyword) {
      kwWrap.classList.remove('d-none');
      kwLabel.textContent = requireKeyword;
      kwInput.value = '';
      submitBtn.disabled = true;
      kwInput.oninput = () => {
        submitBtn.disabled = kwInput.value.trim() !== requireKeyword;
      };
    } else {
      kwWrap.classList.add('d-none');
      kwInput.oninput = null;
      submitBtn.disabled = false;
    }

    const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    submitBtn.onclick = async () => {
      submitBtn.disabled = true;
      try {
        await onConfirm();
        modal.hide();
      } finally {
        submitBtn.disabled = false;
      }
    };
    modal.show();
  }
};
