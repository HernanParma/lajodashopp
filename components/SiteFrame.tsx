'use client';

import { createContext, useContext, useLayoutEffect, useState } from 'react';

export type DesignId = '1' | '2' | '3';

const STORAGE_KEY = 'ljs-design';

type DesignContextValue = {
  design: DesignId;
  setDesign: (design: DesignId) => void;
};

const DesignContext = createContext<DesignContextValue | null>(null);

function readDesign(): DesignId {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === '2' || saved === '3' ? saved : '1';
}

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const [design, setDesignState] = useState<DesignId>('1');

  useLayoutEffect(() => {
    const next = readDesign();
    document.documentElement.dataset.design = next;
    setDesignState(next);
  }, []);

  function setDesign(next: DesignId) {
    document.documentElement.dataset.design = next;
    window.localStorage.setItem(STORAGE_KEY, next);
    setDesignState(next);
  }

  return (
    <DesignContext.Provider value={{ design, setDesign }}>
      <div className="site-root flex min-h-screen flex-col">{children}</div>
    </DesignContext.Provider>
  );
}

export function useDesign() {
  const value = useContext(DesignContext);
  if (!value) throw new Error('useDesign tiene que usarse dentro del sitio público.');
  return value;
}
