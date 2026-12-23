import { useEffect, useRef } from 'react';
import { useChime } from '@/hooks/use-chime';
import { newIds } from '../lib/ticket';
import type { Kot } from '../types';

/** Chimes when a ticket appears that this screen has not shown before. */
export function useTicketChime(tickets: Kot[] | undefined, view: string) {
  const play = useChime();
  const seen = useRef<{ view: string; ids: Set<string> } | null>(null);
  useEffect(() => {
    if (!tickets) return;
    const last = seen.current;
    const fresh = last?.view === view ? newIds(last.ids, tickets) : [];
    seen.current = { view, ids: new Set(tickets.map((kot) => kot.id)) };
    if (fresh.length) play();
  }, [tickets, view, play]);
}
