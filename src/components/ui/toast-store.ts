import { create } from 'zustand';

export interface Toast {
  id: number;
  tone: 'success' | 'danger' | 'alert';
  message: string;
}

const SHOWN_MS = 3_500;
/** Long enough to look up from a tray. */
const ALERT_MS = 8_000;
let nextId = 1;

export const useToasts = create<{ toasts: Toast[] }>()(() => ({ toasts: [] }));

function show(tone: Toast['tone'], message: string): void {
  const id = nextId++;
  // Only the newest matters on a small screen.
  useToasts.setState({ toasts: [{ id, tone, message }] });
  setTimeout(
    () => useToasts.setState(({ toasts }) => ({ toasts: toasts.filter((t) => t.id !== id) })),
    tone === 'alert' ? ALERT_MS : SHOWN_MS,
  );
}

export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('danger', message),
  alert: (message: string) => show('alert', message),
};
