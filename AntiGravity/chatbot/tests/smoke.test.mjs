import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  escapeHtml,
  validateMessageInput,
  groupConversationsByDate,
  getInitials,
  formatTimestamp
} from '../frontend/js/utils.js';
import { renderSafeMarkdown } from '../frontend/js/markdown.js';
import { APP_CONFIG } from '../frontend/js/config.js';

test('escapeHtml neutralizes HTML special characters', () => {
  const input = `<script>alert("xss")</script> & 'test'`;
  const out = escapeHtml(input);
  assert.equal(out, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;');
});

test('validateMessageInput enforces non-empty and 8000 char ceiling', () => {
  assert.equal(validateMessageInput('   ').valid, false);
  assert.equal(validateMessageInput('').valid, false);
  assert.equal(validateMessageInput('a'.repeat(8001)).valid, false);
  const ok = validateMessageInput('  Hello Gemini  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.text, 'Hello Gemini');
});

test('groupConversationsByDate buckets conversations into Today, Yesterday, Previous 7 Days, Older', () => {
  const now = new Date('2026-12-16T12:00:00Z');
  const convs = [
    { id: '1', updated_at: '2026-12-16T10:00:00Z' },
    { id: '2', updated_at: '2026-12-15T10:00:00Z' },
    { id: '3', updated_at: '2026-12-12T10:00:00Z' },
    { id: '4', updated_at: '2026-11-01T10:00:00Z' }
  ];
  const grouped = groupConversationsByDate(convs, now);
  assert.deepEqual(
    grouped.map(([label, items]) => [label, items.map(i => i.id)]),
    [
      ['Today', ['1']],
      ['Yesterday', ['2']],
      ['Previous 7 Days', ['3']],
      ['Older', ['4']]
    ]
  );
});

test('getInitials extracts 1-2 uppercase initials cleanly', () => {
  assert.equal(getInitials('Maya Lin'), 'ML');
  assert.equal(getInitials('Arjun'), 'AR');
  assert.equal(getInitials(''), 'U');
});

test('formatTimestamp handles valid and invalid dates gracefully', () => {
  assert.equal(formatTimestamp('not-a-date'), '');
  assert.ok(formatTimestamp('2026-12-16T10:30:00Z').length > 0);
});

test('renderSafeMarkdown falls back safely without marked/DOMPurify', () => {
  const html = renderSafeMarkdown('<img src=x onerror=alert(1)>');
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!html.includes('<img'));
});

test('config.js points directly to the n8n webhook URL with no secrets', () => {
  assert.equal('SUPABASE_URL' in APP_CONFIG, false);
  assert.equal('SUPABASE_ANON_KEY' in APP_CONFIG, false);
  assert.equal('GEMINI_API_KEY' in APP_CONFIG, false);
  assert.equal(
    APP_CONFIG.N8N_CHAT_WEBHOOK_URL,
    'http://localhost:5678/webhook/a2619544-e003-4001-b0a9-0d95f8c4a903'
  );
});

test('n8n workflow JSON files parse cleanly without Supabase nodes', () => {
  const n8nDir = path.resolve('n8n');
  const files = ['WF-01-Chat-Processing.json', 'WF-04-Global-Error-Handler.json'];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(n8nDir, file), 'utf8');
    assert.ok(!/supabase/i.test(raw), `${file} should not reference Supabase`);
    const parsed = JSON.parse(raw);
    assert.ok(parsed.name, `${file} missing name`);
    assert.ok(Array.isArray(parsed.nodes) && parsed.nodes.length >= 2, `${file} missing nodes`);
    assert.ok(parsed.connections && typeof parsed.connections === 'object', `${file} missing connections`);
  }
});
