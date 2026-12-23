import { useRouter } from 'expo-router';
import { Printer } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Banner } from '@/components/layout/banners';
import { Button } from '@/components/ui/button';
import { Row } from '@/components/ui/stack';
import { clearPrintTrouble, printAgain, usePrintTrouble } from '../lib/print-trouble';

/** Says what did not come out of the printer, with the way to put it right. */
export function PrintTroubleBanner() {
  const t = useTranslations('printing.trouble');
  const router = useRouter();
  const { isMissing, unprinted } = usePrintTrouble();
  const count = unprinted.length;
  if (!count && !isMissing) return null;
  const setUp = () => {
    clearPrintTrouble();
    router.push('/printer');
  };
  return (
    <Banner
      icon={Printer}
      tone={count ? 'danger' : 'warning'}
      text={count ? t('failed', { count }) : t('missing')}
      action={
        <Row gap={2}>
          <Button size="sm" variant="ghost" label={t('dismiss')} onPress={clearPrintTrouble} />
          {count ? (
            <Button size="sm" label={t('again')} onPress={() => void printAgain()} />
          ) : (
            <Button size="sm" label={t('setUp')} onPress={setUp} />
          )}
        </Row>
      }
    />
  );
}
