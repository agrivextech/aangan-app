import { Clock, MapPin, User, type LucideIcon } from 'lucide-react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { PhoneLink } from '@/components/ui/phone-link';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import type { Order } from '@/features/orders';
import { useColors } from '@/theme/use-colors';

/** Who ordered online, so staff can ring them before cooking anything. */
export function OnlineContact({ order }: { order: Order }) {
  const t = useTranslations('guestRequests.approval');
  const format = useFormatter();
  const { contactName, contactPhone, wantedFor, deliveryAddress, note } = order;
  const time = wantedFor
    ? format.dateTime(new Date(wantedFor), { hour: 'numeric', minute: '2-digit' })
    : null;
  return (
    <Stack gap={1.5}>
      {contactName ? <Fact icon={User} text={contactName} /> : null}
      {contactPhone ? <PhoneLink phone={contactPhone} /> : null}
      {deliveryAddress ? <Fact icon={MapPin} text={deliveryAddress} /> : null}
      <Fact icon={Clock} text={time ? t('wantedAt', { time }) : t('asap')} />
      {note ? <Txt tone="inkMuted">{note}</Txt> : null}
    </Stack>
  );
}

function Fact({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  const colors = useColors();
  return (
    <Row gap={1.5} align="flex-start">
      <Icon size={16} color={colors.inkMuted} style={{ marginTop: 3 }} />
      <Txt style={{ flex: 1 }}>{text}</Txt>
    </Row>
  );
}
