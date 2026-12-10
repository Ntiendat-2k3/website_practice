'use client';

import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useMascot } from '../../providers/mascot-provider';
import { CodeMascot } from '../common/code-mascot';
import styles from './mascot-buddy.module.css';

const cheerMessages = [
  'Cố lên nhé! Mỗi dòng code là một bước tiến mới.',
  'Mẹo nhỏ: đọc kỹ test mẫu trước khi viết vòng lặp nhé!',
  'Bé Py đang cổ vũ bạn đây — thử một bài Python mới nào!',
  'Bạn có thể ghé tab Mô tả thuật toán để xem hình chạy trực quan!',
];

/** Linh vật đồng hành góc màn hình: tự bật nhảy khi người dùng có thao tác đặc biệt. */
export function MascotBuddy() {
  const { mood, speech, burstKey, celebrate } = useMascot();
  const [hidden, setHidden] = useState(false);

  if (hidden && mood === 'idle' && !speech) {
    return (
      <div className={styles.buddy}>
        <button type="button" className={styles.restoreBtn} onClick={() => { setHidden(false); celebrate('Bé Py quay lại rồi đây!'); }}>
          <Sparkles size={15} aria-hidden="true" />
          <span>Bé Py</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.buddy}>
      {speech && (
        <div className={styles.bubble} role="status" aria-live="polite">
          {speech}
        </div>
      )}
      <div className={styles.dock}>
        <button
          type="button"
          className={styles.avatarBtn}
          aria-label="Bé Py linh vật CodeLab — nhấn để cổ vũ"
          onClick={() => celebrate(cheerMessages[burstKey % cheerMessages.length])}
        >
          <CodeMascot mood={mood} size={64} burstKey={burstKey} />
        </button>
        <button
          type="button"
          className={styles.dismissBtn}
          aria-label="Thu gọn Bé Py"
          onClick={() => setHidden(true)}
        >
          <X size={12} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
