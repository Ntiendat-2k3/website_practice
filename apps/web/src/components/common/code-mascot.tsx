'use client';

import styles from './code-mascot.module.css';

export type MascotMood = 'idle' | 'curious' | 'shy' | 'celebrate' | 'oops';

/** Linh vật mèo lập trình CodeLab phản ứng theo từng trạng thái thao tác của người dùng. */
export function CodeMascot({
  mood = 'idle',
  size = 96,
  burstKey = 0,
  className = '',
}: {
  mood?: MascotMood;
  size?: number;
  burstKey?: number;
  className?: string;
}) {
  const moodClass = styles[mood] ?? styles.idle;
  const isHappy = mood === 'celebrate';
  const isOops = mood === 'oops';

  return (
    <span className={`${styles.wrap} ${moodClass} ${className}`.trim()} aria-hidden="true">
      <svg
        key={isHappy ? `burst-${burstKey}` : 'steady'}
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className={styles.svg}
      >
        {/* Tia sáng ăn mừng chỉ bật khi mood là celebrate */}
        <g className={styles.sparkles}>
          <path d="M18 32L22 24L26 32L34 36L26 40L22 48L18 40L10 36Z" fill="#ffd166" />
          <path d="M98 22L101 16L104 22L110 25L104 28L101 34L98 28L92 25Z" fill="#54ddbc" />
          <circle cx="34" cy="16" r="4" fill="#ff8fab" />
          <circle cx="88" cy="13" r="3.5" fill="#ffd166" />
          <circle cx="106" cy="48" r="3" fill="#ff8fab" />
        </g>

        <g className={styles.bodyGroup}>
          {/* Đuôi vẫy */}
          <path
            className={styles.tail}
            d="M28 92C14 88 10 72 18 63C23 57 30 62 28 70C26 76 31 82 37 84"
            stroke="#087863"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            className={styles.tail}
            d="M28 92C14 88 10 72 18 63C23 57 30 62 28 70"
            stroke="#54ddbc"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Thân áo hoodie xanh ngọc CodeLab */}
          <rect x="33" y="72" width="54" height="36" rx="18" fill="#008a70" />
          <path d="M46 76H74L70 96H50L46 76Z" fill="#0db99a" opacity="0.45" />
          {/* Huy hiệu thẻ code vàng trên ngực */}
          <rect x="50" y="83" width="20" height="12" rx="6" fill="#ffd166" />
          <path d="M56 87L53 89L56 91M64 87L67 89L64 91M61 86L59 92" stroke="#172334" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

          {/* Đầu và tai mèo */}
          <g className={styles.head}>
            {/* Tai trái & phải */}
            <path d="M31 48L26 20L50 34Z" fill="#087863" stroke="#087863" strokeWidth="4" strokeLinejoin="round" />
            <path d="M89 48L94 20L70 34Z" fill="#087863" stroke="#087863" strokeWidth="4" strokeLinejoin="round" />
            <path d="M33 44L30 27L46 36Z" fill="#ffd6e0" />
            <path d="M87 44L90 27L74 36Z" fill="#ffd6e0" />

            {/* Khuôn mặt tròn mềm */}
            <rect x="27" y="30" width="66" height="50" rx="25" fill="#ffffff" stroke="#087863" strokeWidth="3.5" />
            {/* Vệt trán đặc trưng */}
            <path d="M56 31V39M60 31V41M64 31V39" stroke="#008a70" strokeWidth="2.8" strokeLinecap="round" />

            {/* Má hồng */}
            <ellipse cx="40" cy="63" rx="5.5" ry="3.2" fill="#ff9ebb" opacity="0.72" />
            <ellipse cx="80" cy="63" rx="5.5" ry="3.2" fill="#ff9ebb" opacity="0.72" />

            {/* Mắt theo tâm trạng */}
            {isHappy ? (
              <>
                <path d="M41 55C43 50 49 50 51 55" stroke="#172334" strokeWidth="3" strokeLinecap="round" />
                <path d="M69 55C71 50 77 50 79 55" stroke="#172334" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : isOops ? (
              <>
                <path d="M42 51L49 57M49 51L42 57" stroke="#ce4d50" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M71 51L78 57M78 51L71 57" stroke="#ce4d50" strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : (
              <g className={styles.eyeNormal}>
                <circle cx="46" cy="54" r="5" fill="#172334" />
                <circle cx="74" cy="54" r="5" fill="#172334" />
                <circle cx="48" cy="52" r="1.8" fill="#ffffff" />
                <circle cx="76" cy="52" r="1.8" fill="#ffffff" />
              </g>
            )}

            {/* Mũi & miệng */}
            <path d="M58 60L62 60L60 63Z" fill="#ff758f" />
            {isHappy ? (
              <path d="M54 64C56 69 64 69 66 64" stroke="#172334" strokeWidth="2.5" strokeLinecap="round" fill="#ffd6e0" />
            ) : isOops ? (
              <path d="M54 67C57 64 63 64 66 67" stroke="#172334" strokeWidth="2.5" strokeLinecap="round" />
            ) : (
              <path d="M55 64C57 67 60 66 60 64C60 66 63 67 65 64" stroke="#172334" strokeWidth="2.3" strokeLinecap="round" />
            )}
          </g>

          {/* Hai bàn chân trước (giơ lên che mắt khi gõ mật khẩu ở trạng thái shy) */}
          <g className={styles.paws}>
            <ellipse cx="45" cy="77" rx="8.5" ry="6.5" fill="#ffffff" stroke="#087863" strokeWidth="3" />
            <ellipse cx="75" cy="77" rx="8.5" ry="6.5" fill="#ffffff" stroke="#087863" strokeWidth="3" />
            <circle cx="45" cy="78" r="2.2" fill="#ff9ebb" />
            <circle cx="75" cy="78" r="2.2" fill="#ff9ebb" />
          </g>
        </g>
      </svg>
    </span>
  );
}
