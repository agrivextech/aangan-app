import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen, type ScreenFrame } from '@/components/layout/screen';
import { CardList } from '@/components/ui/card-list';
import { EmptyState } from '@/components/ui/empty-state';
import { Segmented } from '@/components/ui/segmented';
import { Stack } from '@/components/ui/stack';
import { useMe } from '@/features/auth';
import { space } from '@/theme/tokens';
import { useCleaning } from '../../api/use-house';
import { CLEANING_VIEWS, type CleaningView, firstView, roomsToShow } from '../../lib/cleaning';
import type { CleaningRoom } from '../../types';
import { RoomCard } from './room-card';

/** The rooms to clean today, for whoever is on the floor with a phone. */
export function CleaningScreen({ frame }: { frame: ScreenFrame }) {
  const t = useTranslations('shell.nav');
  const query = useCleaning();
  return (
    <Screen title={t('housekeeping')} {...frame}>
      <QueryView query={query}>
        {(rooms) => <CleaningList rooms={rooms} refetch={query.refetch} />}
      </QueryView>
    </Screen>
  );
}

interface CleaningListProps {
  rooms: CleaningRoom[];
  refetch: () => Promise<unknown>;
}

function CleaningList({ rooms, refetch }: CleaningListProps) {
  const t = useTranslations('hotel.house');
  const { data: me } = useMe();
  const [picked, setPicked] = useState<CleaningView | null>(null);
  const view = picked ?? firstView(rooms, me?.id);
  const shown = roomsToShow(rooms, view, me?.id).map((room) => ({ ...room, id: room.roomId }));
  return (
    <>
      <Stack style={styles.views}>
        <Segmented
          label={t('view')}
          value={view}
          options={CLEANING_VIEWS.map((value) => ({ value, label: t(`views.${value}`) }))}
          onChange={setPicked}
        />
      </Stack>
      <CardList
        items={shown}
        renderCard={(room) => <RoomCard room={room} />}
        empty={<EmptyState title={t('emptyTitle')} description={t('emptyAbout')} />}
        refetch={refetch}
      />
    </>
  );
}

const styles = StyleSheet.create({
  views: { paddingHorizontal: space(4), paddingVertical: space(3) },
});
