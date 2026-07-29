import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'mp-theme';

/** Lê o tema que o script inline do index.html já aplicou no <html>. */
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/**
 * Tema claro/escuro com escolha persistida. A resolução inicial acontece no
 * script inline do index.html — aqui só sincronizamos e alternamos.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof document === 'undefined' ? 'light' : currentTheme(),
  );

  const apply = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Modo privado pode bloquear o storage; o tema ainda vale nesta sessão.
    }
  }, []);

  const toggle = useCallback(() => {
    apply(currentTheme() === 'dark' ? 'light' : 'dark');
  }, [apply]);

  // Acompanha o sistema enquanto o usuário não tiver escolhido manualmente.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch {
        saved = null;
      }
      if (saved === 'dark' || saved === 'light') return;
      const next: Theme = e.matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return { theme, toggle };
}
