import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Panel } from '@/components/ui/panel';
import { Section } from '@/components/ui/section';
import type { NotePreset } from '@/features/menu';
import type { CartLine } from '@/features/orders';
import { space } from '@/theme/tokens';
import type { OrderTicket } from '../../api/use-order-ticket';
import { CartLineRow } from './cart-line-row';
import { LineActionsSheet, useLineKinds, type PickedLine } from './line-actions';
import { LineSheet } from './line-sheets';
import { NoteSheet } from './note-sheet';
import { SendBar } from './send-bar';
import { SentLineRow } from './sent-line-row';

export interface TicketPanelProps {
  ticket: OrderTicket;
  presets: NotePreset[];
  /** Back to the menu, on phones where the ticket covers it. */
  onAddMore?: () => void;
}

/** What is on the order so far, then the new picks waiting to go to the kitchen. */
export function TicketPanel({ ticket, presets, onAddMore }: TicketPanelProps) {
  const ta = useTranslations('app');
  const [noteLine, setNoteLine] = useState<CartLine | null>(null);
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: space(4), gap: space(4) }}>
        <NewLines ticket={ticket} onEditNote={setNoteLine} />
        <SavedLines ticket={ticket} />
        {onAddMore && ticket.isEditable ? (
          <Button variant="secondary" icon={Plus} label={ta('addMore')} onPress={onAddMore} />
        ) : null}
      </ScrollView>
      <SendBar ticket={ticket} />
      <NoteSheet
        line={noteLine}
        presets={presets}
        onSave={ticket.setNote}
        onClose={() => setNoteLine(null)}
      />
    </>
  );
}

interface NewLinesProps {
  ticket: OrderTicket;
  onEditNote: (line: CartLine) => void;
}

function NewLines({ ticket, onEditNote }: NewLinesProps) {
  const t = useTranslations('order.ticket');
  if (!ticket.lines.length) {
    if (ticket.order?.items.length) return null;
    return <EmptyState title={t('emptyTitle')} description={t('emptyHint')} />;
  }
  return (
    <Section title={t('newItems')}>
      <Panel>
        {ticket.lines.map((line) => (
          <CartLineRow
            key={line.clientId}
            line={line}
            onQuantity={ticket.setQuantity}
            onEditNote={onEditNote}
            onCourse={ticket.type === 'DINE_IN' ? ticket.setCourse : undefined}
          />
        ))}
      </Panel>
    </Section>
  );
}

function SavedLines({ ticket }: { ticket: OrderTicket }) {
  const t = useTranslations('order.ticket');
  const kindsOf = useLineKinds(ticket.isEditable);
  const [asking, setAsking] = useState<PickedLine['line'] | null>(null);
  const [picked, setPicked] = useState<PickedLine | null>(null);
  const { order } = ticket;
  if (!order?.items.length) return null;
  return (
    <Section title={t('onOrder')}>
      <Panel>
        {order.items.map((line) => (
          <SentLineRow
            key={line.id}
            line={line}
            onPress={kindsOf(line).length ? () => setAsking(line) : undefined}
          />
        ))}
      </Panel>
      <LineActionsSheet
        line={asking}
        kinds={asking ? kindsOf(asking) : []}
        onPick={setPicked}
        onClose={() => setAsking(null)}
      />
      <LineSheet orderId={order.id} picked={picked} onClose={() => setPicked(null)} />
    </Section>
  );
}
