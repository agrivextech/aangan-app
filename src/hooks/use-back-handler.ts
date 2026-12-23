import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

/** Android's back button closes what is open on the screen before it leaves the screen. */
export function useBackHandler(isActive: boolean, onBack: () => void): void {
  useFocusEffect(
    useCallback(() => {
      if (!isActive) return;
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        onBack();
        return true;
      });
      return () => listener.remove();
    }, [isActive, onBack]),
  );
}
