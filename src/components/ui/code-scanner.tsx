import { CameraView, useCameraPermissions, type BarcodeType } from 'expo-camera';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { radius } from '@/theme/tokens';
import { Button } from './button';
import { EmptyState } from './empty-state';
import { Sheet } from './sheet';

const TYPES: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'];

export interface CodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  onCode: (code: string) => void;
}

/** Reads one barcode or QR code with the camera, then closes. */
export function CodeScanner({ isOpen, onClose, title, onCode }: CodeScannerProps) {
  return (
    <Sheet isOpen={isOpen} onClose={onClose} title={title}>
      <Camera
        onCode={(code) => {
          onClose();
          onCode(code);
        }}
      />
    </Sheet>
  );
}

function Camera({ onCode }: { onCode: (code: string) => void }) {
  const t = useTranslations('app.camera');
  const [permission, ask] = useCameraPermissions();
  const [hasRead, setHasRead] = useState(false);
  if (!permission?.granted) {
    return (
      <EmptyState
        title={t('title')}
        description={t(permission?.canAskAgain === false ? 'blocked' : 'hint')}
        action={
          permission?.canAskAgain === false ? undefined : (
            <Button label={t('allow')} onPress={() => void ask()} />
          )
        }
      />
    );
  }
  return (
    <View style={styles.frame}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{ barcodeTypes: TYPES }}
        onBarcodeScanned={
          hasRead
            ? undefined
            : ({ data }) => {
                setHasRead(true);
                onCode(data);
              }
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { height: 320, borderRadius: radius.md, overflow: 'hidden' },
});
