import { useState, type ReactNode } from 'react';
import { Modal } from 'react-native';
import { useRelock } from '../hooks/use-relock';
import { useLockState } from '../lib/lock-state';
import { LockScreen } from './lock-screen';

/**
 * Covers the app until the phone's owner unlocks it. Before the first unlock nothing is drawn
 * underneath; later the screens stay, so an order half taken is still there.
 */
export function AppLock({ children }: { children: ReactNode }) {
  const isLocked = useLockState((state) => state.isLocked);
  const [hasOpened, setHasOpened] = useState(!isLocked);
  if (!isLocked && !hasOpened) setHasOpened(true);
  useRelock();
  return (
    <>
      {hasOpened ? children : null}
      {/* A modal made anew each time, so it lands on top of any sheet already open. */}
      {isLocked ? (
        <Modal visible animationType="none" statusBarTranslucent navigationBarTranslucent>
          <LockScreen />
        </Modal>
      ) : null}
    </>
  );
}
