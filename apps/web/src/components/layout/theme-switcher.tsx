'use client';
import { Button } from 'antd';
import { Moon, Sun } from 'lucide-react';
import { useColorMode } from '../../providers/app-providers';
export function ThemeSwitcher() {
  const { mode, toggleTheme } = useColorMode();
  return <Button aria-label={mode === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'} aria-pressed={mode === 'dark'} icon={mode === 'light' ? <Moon size={18} /> : <Sun size={18} />} onClick={toggleTheme} />;
}
