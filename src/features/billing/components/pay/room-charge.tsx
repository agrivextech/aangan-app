import { BedDouble } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { SearchBox } from '@/components/ui/search-box';
import { Sheet } from '@/components/ui/sheet';
import { Txt } from '@/components/ui/txt';
import { formatMoney } from '@/lib/format/money';
import { newClientId } from '@/lib/utils/client-id';
import { useRoomGuests } from '../../api/use-billing-data';
import type { PaymentEntry } from '../../hooks/use-payment-entry';
import { findRooms } from '../../lib/find-rooms';
import { roomTender } from '../../lib/tenders';
import type { RoomGuest } from '../../types';

/** A guest staying in the hotel pays when they leave. */
export function RoomCharge({ entry }: { entry: PaymentEntry }) {
  const t = useTranslations('billing.room');
  const [isPicking, setIsPicking] = useState(false);
  const { data: rooms = [] } = useRoomGuests();
  if (entry.remaining === 0 || !rooms.length) return null;
  // What is typed in the amount, so a table can split between a room and cash.
  const amount = Math.min(entry.amount || entry.remaining, entry.remaining);
  const charge = (room: RoomGuest) => {
    const name = t('part', { room: room.room, guest: room.guest });
    entry.addPart(roomTender(room, { clientId: newClientId(), name, amount }));
    setIsPicking(false);
  };
  return (
    <>
      <Button
        variant="secondary"
        icon={BedDouble}
        label={t('charge')}
        onPress={() => setIsPicking(true)}
      />
      <Sheet
        isOpen={isPicking}
        onClose={() => setIsPicking(false)}
        title={t('title', { amount: formatMoney(amount) })}
        description={t('description')}
      >
        <RoomList rooms={rooms} onPick={charge} />
      </Sheet>
    </>
  );
}

interface RoomListProps {
  rooms: RoomGuest[];
  onPick: (room: RoomGuest) => void;
}

function RoomList({ rooms, onPick }: RoomListProps) {
  const t = useTranslations('billing.room');
  const [search, setSearch] = useState('');
  const found = findRooms(rooms, search);
  const detailOf = ({ guests, mealPlan }: RoomGuest) =>
    t('stay', { guests, meals: t(`meals.${mealPlan}`) });
  return (
    <>
      <SearchBox
        label={t('search')}
        placeholder={t('search')}
        value={search}
        onChange={setSearch}
      />
      {found.length ? (
        <Panel>
          {found.map((room, index) => (
            <ListRow
              key={room.folioId}
              leading={
                <Txt size="lg" weight="semibold" isNumeric>
                  {room.room}
                </Txt>
              }
              title={room.guest}
              detail={detailOf(room)}
              isLast={index === found.length - 1}
              onPress={() => onPick(room)}
            />
          ))}
        </Panel>
      ) : (
        <Txt align="center" tone="inkMuted">
          {t('nobody')}
        </Txt>
      )}
    </>
  );
}
