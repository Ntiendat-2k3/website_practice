'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { MascotMood } from '../components/common/code-mascot';

const STORAGE_KEY = 'codelab-mascot-celebrate';

type MascotStateValue = {
  mood: MascotMood;
  speech: string;
  burstKey: number;
};

type MascotActionsValue = {
  celebrate: (message?: string, options?: { persistAcrossNavigation?: boolean }) => void;
  react: (nextMood: Exclude<MascotMood, 'idle' | 'celebrate'>, message?: string, durationMs?: number) => void;
  reset: () => void;
};

const MascotStateContext = createContext<MascotStateValue>({
  mood: 'idle',
  speech: '',
  burstKey: 0,
});

const MascotActionsContext = createContext<MascotActionsValue>({
  celebrate: () => undefined,
  react: () => undefined,
  reset: () => undefined,
});

/** Tách riêng state và actions của linh vật để các trang chỉ gọi `celebrate` không bị re-render khi linh vật nhảy. */
export function MascotProvider({ children }: { children: ReactNode }) {
  const [mood, setMood] = useState<MascotMood>('idle');
  const [speech, setSpeech] = useState('');
  const [burstKey, setBurstKey] = useState(0);
  const moodTimer = useRef<number | undefined>(undefined);
  const speechTimer = useRef<number | undefined>(undefined);

  const clearTimers = useCallback(() => {
    if (moodTimer.current !== undefined) window.clearTimeout(moodTimer.current);
    if (speechTimer.current !== undefined) window.clearTimeout(speechTimer.current);
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    setMood('idle');
    setSpeech('');
  }, [clearTimers]);

  const celebrate = useCallback((message?: string, options?: { persistAcrossNavigation?: boolean }) => {
    clearTimers();
    if (options?.persistAcrossNavigation && typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ message: message ?? 'Chào mừng trở lại CodeLab!', expiresAt: Date.now() + 8000 }),
        );
      } catch { /* Bỏ qua nếu trình duyệt chặn sessionStorage. */ }
    }
    setMood('celebrate');
    setBurstKey((current) => current + 1);
    if (message) setSpeech(message);
    moodTimer.current = window.setTimeout(() => setMood('idle'), 2200);
    speechTimer.current = window.setTimeout(() => setSpeech(''), 4200);
  }, [clearTimers]);

  const react = useCallback((nextMood: Exclude<MascotMood, 'idle' | 'celebrate'>, message?: string, durationMs = 2200) => {
    clearTimers();
    setMood(nextMood);
    setSpeech(message ?? '');
    if (durationMs > 0) {
      moodTimer.current = window.setTimeout(() => setMood('idle'), durationMs);
      if (message) speechTimer.current = window.setTimeout(() => setSpeech(''), durationMs + 1400);
    }
  }, [clearTimers]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      window.sessionStorage.removeItem(STORAGE_KEY);
      const parsed = JSON.parse(raw) as { message?: string; expiresAt?: number };
      if (typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
        const timer = window.setTimeout(() => celebrate(parsed.message ?? 'Chào mừng trở lại!'), 120);
        return () => window.clearTimeout(timer);
      }
    } catch { /* Bỏ qua dữ liệu lưu tạm không hợp lệ. */ }
    return undefined;
  }, [celebrate]);

  useEffect(() => clearTimers, [clearTimers]);

  const stateValue = useMemo(() => ({ mood, speech, burstKey }), [mood, speech, burstKey]);
  const actionsValue = useMemo(() => ({ celebrate, react, reset }), [celebrate, react, reset]);

  return (
    <MascotActionsContext.Provider value={actionsValue}>
      <MascotStateContext.Provider value={stateValue}>
        {children}
      </MascotStateContext.Provider>
    </MascotActionsContext.Provider>
  );
}

/** Chỉ đăng ký nhận hành động mà không re-render khi trạng thái linh vật đổi. */
export function useMascotActions() {
  return useContext(MascotActionsContext);
}

export function useMascot() {
  return { ...useContext(MascotStateContext), ...useContext(MascotActionsContext) };
}
