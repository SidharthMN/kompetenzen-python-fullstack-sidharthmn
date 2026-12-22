import { escapeHtml } from './utils.js';

let hookRegistered = false;

/**
 * Render Markdown safely using marked + highlight.js + DOMPurify.
 */
export function renderSafeMarkdown(markdownText, libs = {}) {
  const markedLib = libs.marked || (typeof window !== 'undefined' ? window.marked : null);
  const purifyLib = libs.DOMPurify || (typeof window !== 'undefined' ? window.DOMPurify : null);
  const hljsLib = libs.hljs || (typeof window !== 'undefined' ? window.hljs : null);

  if (!markedLib || !purifyLib) {
    return `<p>${escapeHtml(markdownText || '').replace(/\n/g, '<br>')}</p>`;
  }

  if (!hookRegistered && typeof purifyLib.addHook === 'function') {
    purifyLib.addHook('afterSanitizeAttributes', (node) => {
      if (node.tagName === 'A') {
        const href = node.getAttribute('href') || '';
        if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href) && !href.startsWith('#')) {
          node.removeAttribute('href');
        }
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer');
      }
    });
    hookRegistered = true;
  }

  const renderer = new markedLib.Renderer();
  renderer.html = (token) => {
    const raw = typeof token === 'object' ? token.text || token.raw || '' : String(token || '');
    return escapeHtml(raw);
  };

  renderer.code = (token, langArg) => {
    const rawCode = typeof token === 'object' ? (token.text || '') : String(token || '');
    const rawLang = typeof token === 'object' ? (token.lang || '') : String(langArg || '');
    const lang = rawLang.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9_+-]/g, '');

    let highlighted = escapeHtml(rawCode);
    let displayLang = lang || 'text';

    if (hljsLib) {
      try {
        if (lang && hljsLib.getLanguage(lang)) {
          highlighted = hljsLib.highlight(rawCode, { language: lang }).value;
        } else {
          const auto = hljsLib.highlightAuto(rawCode);
          highlighted = auto.value;
          if (!lang && auto.language) displayLang = auto.language;
        }
      } catch (_) {
        highlighted = escapeHtml(rawCode);
      }
    }

    return (
      `<div class="code-block-wrapper">` +
        `<div class="code-block-header">` +
          `<span>${escapeHtml(displayLang)}</span>` +
          `<button type="button" class="copy-code-btn" aria-label="Copy code block">` +
            `<i class="bi bi-clipboard me-1"></i>Copy code` +
          `</button>` +
        `</div>` +
        `<pre><code class="hljs language-${escapeHtml(displayLang)}">${highlighted}</code></pre>` +
      `</div>`
    );
  };

  const rawHtml = markedLib.parse(markdownText || '', {
    renderer,
    gfm: true,
    breaks: true
  });

  return purifyLib.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p', 'br', 'hr', 'blockquote', 'pre', 'code',
      'ul', 'ol', 'li', 'strong', 'em', 'del', 's',
      'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'div', 'span', 'button', 'i'
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'type', 'aria-label'],
    ALLOW_DATA_ATTR: false
  });
}
