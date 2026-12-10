'use client';

import DOMPurify from 'dompurify';

let hooksRegistered = false;

function ensureSanitizeHooks() {
  if (hooksRegistered || typeof window === 'undefined') return;
  hooksRegistered = true;
  // Gắn lazy-load và giải mã bất đồng bộ cho mọi thẻ <img> trong nội dung Markdown/Word để tối ưu LCP & băng thông.
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'IMG') {
      if (!node.getAttribute('loading')) node.setAttribute('loading', 'lazy');
      if (!node.getAttribute('decoding')) node.setAttribute('decoding', 'async');
    }
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

/** Lọc HTML an toàn (Markdown/DOCX) và tự động gắn thuộc tính tối ưu tải ảnh. */
export function sanitizeRichHtml(rawHtml: string): string {
  ensureSanitizeHooks();
  return DOMPurify.sanitize(rawHtml, {
    FORBID_TAGS: ['style', 'iframe', 'form', 'object', 'embed'],
  });
}
