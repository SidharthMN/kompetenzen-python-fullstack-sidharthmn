/**
 * Centralized reactive-style application state store.
 */
export const state = {
  user: null,
  profile: null,
  preferences: {
    theme: localStorage.getItem('aether_theme') || 'system',
    preferred_model: 'gemini-2.5-flash'
  },
  conversations: [],
  conversationsPagination: {
    offset: 0,
    hasMore: false,
    loading: false
  },
  searchFilter: '',
  activeConversationId: null,
  activeConversation: null,
  messages: [],
  messagesHasMore: false,
  isGenerating: false,
  editingMessageId: null,
  lastFailedAction: null
};

export function resetWorkspaceState() {
  state.conversations = [];
  state.conversationsPagination = { offset: 0, hasMore: false, loading: false };
  state.searchFilter = '';
  state.activeConversationId = null;
  state.activeConversation = null;
  state.messages = [];
  state.messagesHasMore = false;
  state.isGenerating = false;
  state.editingMessageId = null;
  state.lastFailedAction = null;
}
