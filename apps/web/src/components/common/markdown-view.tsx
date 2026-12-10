'use client';

import { useEffect, useState } from 'react';
import { Skeleton } from 'antd';
import { marked } from 'marked';
import { sanitizeRichHtml } from '../../lib/sanitize-html';
import styles from './markdown-view.module.css';

/** Chỉ đưa HTML đã lọc vào DOM; bản gốc Markdown vẫn được giữ riêng để xuất lại. */
export function MarkdownView({ source }: { source: string }) {
  const [rendered, setRendered] = useState<{ source: string; html: string } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve(marked.parse(source, { async: false, gfm: true })).then((parsed) => {
      if (active) setRendered({ source, html: sanitizeRichHtml(parsed) });
    });
    return () => { active = false; };
  }, [source]);

  if (source.trim() && rendered?.source !== source) {
    return <Skeleton active paragraph={{ rows: 5 }} />;
  }

  return <div className={styles.content} dangerouslySetInnerHTML={{ __html: rendered?.html ?? '' }} />;
}
