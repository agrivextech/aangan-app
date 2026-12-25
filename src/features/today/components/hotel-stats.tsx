import { useTranslations } from 'use-intl';
import { StatGrid, StatTile } from '@/components/ui/stat-tile';
import { useBoard } from '@/features/hotel';

/** The hotel's day in four numbers: rooms taken, who comes, who goes, and what is not ready. */
export function HotelStats() {
  const t = useTranslations('today.hotel');
  const counts = useBoard().data?.counts;
  const full = counts?.rooms ? Math.round((counts.inHouse / counts.rooms) * 100) : 0;
  return (
    <StatGrid>
      <StatTile
        label={t('taken')}
        value={counts && t('ofRooms', { count: counts.inHouse, rooms: counts.rooms })}
        detail={t('percentFull', { percent: full })}
      />
      <StatTile label={t('arriving')} value={counts?.arrivals} detail={t('arrivingDetail')} />
      <StatTile label={t('leaving')} value={counts?.departures} detail={t('leavingDetail')} />
      <StatTile label={t('notReady')} value={counts?.notReady} detail={t('notReadyDetail')} />
    </StatGrid>
  );
}
