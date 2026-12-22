/**
 * Pure utility functions for validation, date grouping, and formatting.
 */

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateMessageInput(rawText, maxLength = 8000) {
  const trimmed = typeof rawText === 'string' ? rawText.trim() : '';
  if (!trimmed) {
    return { valid: false, error: 'Message cannot be empty.' };
  }
  if (trimmed.length > maxLength) {
    return { valid: false, error: `Message cannot exceed ${maxLength.toLocaleString()} characters.` };
  }
  return { valid: true, text: trimmed };
}

export function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
    ', ' +
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function groupConversationsByDate(conversations, nowDate = new Date()) {
  const groups = {
    Today: [],
    Yesterday: [],
    'Previous 7 Days': [],
    Older: []
  };

  const startOfToday = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
  const oneDayMs = 86400000;

  for (const conv of conversations) {
    const ts = new Date(conv.updated_at || conv.created_at).getTime();
    if (Number.isNaN(ts)) {
      groups.Older.push(conv);
      continue;
    }
    if (ts >= startOfToday) {
      groups.Today.push(conv);
    } else if (ts >= startOfToday - oneDayMs) {
      groups.Yesterday.push(conv);
    } else if (ts >= startOfToday - 7 * oneDayMs) {
      groups['Previous 7 Days'].push(conv);
    } else {
      groups.Older.push(conv);
    }
  }

  return Object.entries(groups).filter(([, items]) => items.length > 0);
}

export function getInitials(name) {
  const clean = (name || 'U').trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}
