'use client';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { ACTIONS_SEED, type ActionItem, type ColourKey } from './data';

type Store = {
  colour: ColourKey; setColour: (c: ColourKey) => void;
  C: number; M: number; setC: (n: number) => void; setM: (n: number) => void;
  paused: Record<string, boolean>; togglePause: (id: string) => void;
  actions: ActionItem[]; advance: (key: string) => void; assign: (key: string) => void;
  assigned: number;
  focusAd: string | null; setFocusAd: (id: string | null) => void;
  toast: string | null; say: (m: string) => void;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('StoreProvider missing'); return s; };

const NEXT = { suggested: 'assigned', assigned: 'done', done: 'suggested' } as const;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [colour, setColour] = useState<ColourKey>('Sage Green');
  const [C, setC] = useState(401);
  const [M, setM] = useState(45);
  const [paused, setPaused] = useState<Record<string, boolean>>({});
  const [actions, setActions] = useState(ACTIONS_SEED);
  const [toast, setToast] = useState<string | null>(null);
  const [focusAd, setFocusAd] = useState<string | null>(null);

  const say = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(t => (t === m ? null : t)), 2400); }, []);
  const advance = useCallback((key: string) => setActions(a => a.map(x => x.key === key ? { ...x, s: NEXT[x.s] } : x)), []);
  const assign = useCallback((key: string) => {
    setActions(a => a.map(x => x.key === key && x.s === 'suggested' ? { ...x, s: 'assigned' } : x));
    say('Assigned. See it on the Actions board.');
  }, [say]);
  const togglePause = useCallback((id: string) => setPaused(p => ({ ...p, [id]: !p[id] })), []);

  const value = useMemo<Store>(() => ({
    colour, setColour, C, M, setC, setM, paused, togglePause, actions, advance, assign,
    assigned: actions.filter(a => a.s === 'assigned').length, focusAd, setFocusAd, toast, say,
  }), [colour, C, M, paused, actions, focusAd, toast, advance, assign, togglePause, say]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
