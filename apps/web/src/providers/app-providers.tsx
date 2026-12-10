'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { App, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createAppTheme, type ColorMode } from '@starter/ui';
import { MascotProvider } from './mascot-provider';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
      },
    },
  }));
  const mode = useSyncExternalStore<ColorMode>(subscribeColorMode, getColorMode, () => 'light');
  useEffect(() => { document.documentElement.dataset.theme = mode; }, [mode]);
  const toggleTheme = useCallback(() => {
    const next = getColorMode() === 'light' ? 'dark' : 'light';
    window.localStorage.setItem('color-mode', next);
    window.dispatchEvent(new Event('color-mode-change'));
  }, []);
  const themeValue = useMemo(() => ({ mode, toggleTheme }), [mode, toggleTheme]);
  const antTheme = useMemo(() => createAppTheme(mode), [mode]);

  return <QueryClientProvider client={queryClient}>
    <ConfigProvider locale={viVN} theme={antTheme}>
      <App>
        <ThemeContext.Provider value={themeValue}>
          <MascotProvider>{children}</MascotProvider>
        </ThemeContext.Provider>
      </App>
    </ConfigProvider>
  </QueryClientProvider>;
}

function getColorMode(): ColorMode { return window.localStorage.getItem('color-mode') === 'dark' ? 'dark' : 'light'; }
function subscribeColorMode(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('color-mode-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('color-mode-change', callback);
  };
}

const ThemeContext = createContext<{ mode: ColorMode; toggleTheme: () => void }>({ mode: 'light', toggleTheme: () => undefined });
export function useColorMode() { return useContext(ThemeContext); }
