import { useState } from 'react';
import { ScanBarcode } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { useTranslations } from 'use-intl';
import { CodeScanner } from '@/components/ui/code-scanner';
import { useColors } from '@/theme/use-colors';

/** Bottled drinks and packets go on the order by their barcode. */
export function ScanButton({ onCode }: { onCode: (code: string) => void }) {
  const t = useTranslations('app');
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('scan')}
        hitSlop={12}
        onPress={() => setIsOpen(true)}
      >
        <ScanBarcode size={20} color={colors.brand} />
      </Pressable>
      <CodeScanner
        isOpen={isOpen}
        title={t('scan')}
        onClose={() => setIsOpen(false)}
        onCode={onCode}
      />
    </>
  );
}
