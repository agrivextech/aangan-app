import { Clock } from 'lucide-react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { useColors } from '@/theme/use-colors';
import { Row } from './stack';
import { Txt } from './txt';

/** The time a customer asked for their food; nothing when they want it right away. */
export function WantedTime({ at }: { at?: string | null }) {
  const t = useTranslations('orders');
  const format = useFormatter();
  const colors = useColors();
  if (!at) return null;
  const time = format.dateTime(new Date(at), { hour: 'numeric', minute: '2-digit' });
  return (
    <Row gap={1.5}>
      <Clock size={16} color={colors.ink} />
      <Txt weight="medium">{t('wantedAt', { time })}</Txt>
    </Row>
  );
}
