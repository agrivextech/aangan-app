import { useEffect, useState } from 'react';

const SECOND_MS = 1000;

/** Counts down from what the server said, so a till with a wrong clock is still right. */
export function useSecondsLeft(secondsLeft: number, asOf: number): number {
  const [now, setNow] = useState(asOf);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), SECOND_MS);
    return () => clearInterval(timer);
  }, []);
  const passed = Math.max(0, Math.floor((now - asOf) / SECOND_MS));
  return Math.max(0, secondsLeft - passed);
}
