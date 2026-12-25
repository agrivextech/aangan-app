import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen, type ScreenFrame } from '@/components/layout/screen';
import { CardList } from '@/components/ui/card-list';
import { ChipGroup } from '@/components/ui/chip-group';
import { EmptyState } from '@/components/ui/empty-state';
import { Stack } from '@/components/ui/stack';
import { space } from '@/theme/tokens';
import { useBoard, useStayRequests } from '../../api/use-desk';
import { type StayGroup, staysOf } from '../../lib/desk';
import type { Board } from '../../types';
import { RequestCard } from './request-card';
import { StayCard } from './stay-card';

type DeskView = 'requests' | StayGroup;
const GROUPS: StayGroup[] = ['arriving', 'leaving', 'staying'];

/** Who is asking, coming, going and staying, for a manager away from the front desk. */
export function DeskScreen({ frame }: { frame: ScreenFrame }) {
  const nav = useTranslations('shell.nav');
  const board = useBoard();
  return (
    <Screen title={nav('front-desk')} {...frame}>
      <QueryView query={board}>{(data) => <Desk board={data} refetch={board.refetch} />}</QueryView>
    </Screen>
  );
}

interface DeskProps {
  board: Board;
  refetch: () => Promise<unknown>;
}

function Desk({ board, refetch }: DeskProps) {
  const t = useTranslations('hotel.desk');
  const [view, setView] = useState<DeskView>('requests');
  const { data: requests = [] } = useStayRequests();
  const countOf = (id: DeskView) =>
    id === 'requests' ? requests.length : staysOf(board, id).length;
  const chips = (['requests', ...GROUPS] as const).map((id) => ({
    id,
    label: t('count', { name: t(`views.${id}`), count: countOf(id) }),
  }));
  return (
    <>
      <Stack style={styles.views}>
        <ChipGroup label={t('view')} chips={chips} value={view} onChange={setView} />
      </Stack>
      {view === 'requests' ? (
        <RequestList />
      ) : (
        <CardList
          items={staysOf(board, view)}
          renderCard={(stay) => <StayCard stay={stay} rooms={board.rooms} />}
          empty={<EmptyState title={t(`empty.${view}`)} />}
          refetch={refetch}
        />
      )}
    </>
  );
}

function RequestList() {
  const t = useTranslations('hotel.requests');
  const query = useStayRequests();
  return (
    <QueryView query={query}>
      {(requests) => (
        <CardList
          items={requests}
          renderCard={(request) => <RequestCard request={request} />}
          empty={<EmptyState title={t('emptyTitle')} description={t('emptyAbout')} />}
          refetch={query.refetch}
        />
      )}
    </QueryView>
  );
}

const styles = StyleSheet.create({ views: { paddingVertical: space(3) } });
