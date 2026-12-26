import { useCan } from '@/features/auth';
import { useKeepAwake } from 'expo-keep-awake';
import { Volume2, VolumeX } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/layout/screen';
import { ChipGroup } from '@/components/ui/chip-group';
import { Controls } from '@/components/ui/controls';
import { IconButton } from '@/components/ui/icon-button';
import { Segmented } from '@/components/ui/segmented';
import { Stack } from '@/components/ui/stack';
import { usePreferences } from '@/lib/storage/preferences';
import { space } from '@/theme/tokens';
import { useDoneTickets, useOpenTickets, useStations } from '../api/use-kitchen-data';
import { useTicketChime } from '../hooks/use-ticket-chime';
import { DishSupply } from './dish-supply';
import { DoneList } from './done-list';
import { TicketBoard } from './ticket-board';

type View = 'line' | 'done' | 'supply';

/** The screen stays on: a cook has no clean finger to wake it. */
export function KitchenScreen({ actions }: { actions?: ReactNode }) {
  useKeepAwake();
  const t = useTranslations('kitchen');
  const [view, setView] = useState<View>('line');
  const [stationId, setStationId] = useState<string | null>(null);
  const open = useOpenTickets(stationId);
  const done = useDoneTickets(stationId, view === 'done');
  useTicketChime(open.data, stationId ?? 'all');
  const lineLabel = open.data ? `${t('tabs.line')} (${open.data.length})` : t('tabs.line');
  return (
    <Screen
      title={t('title')}
      actions={
        <>
          <SoundButton />
          {actions}
        </>
      }
    >
      <Stack gap={3} style={{ paddingVertical: space(3) }}>
        <Controls>
          <Views value={view} lineLabel={lineLabel} onChange={setView} />
        </Controls>
        <StationFilter value={stationId} onChange={setStationId} />
      </Stack>
      {view === 'line' ? <TicketBoard query={open} /> : null}
      {view === 'done' ? <DoneList query={done} /> : null}
      {view === 'supply' ? <DishSupply stationId={stationId} /> : null}
    </Screen>
  );
}

function SoundButton() {
  const t = useTranslations('kitchen');
  const { hasSound, set } = usePreferences();
  return (
    <IconButton
      icon={hasSound ? Volume2 : VolumeX}
      label={hasSound ? t('soundOn') : t('soundOff')}
      onPress={() => set({ hasSound: !hasSound })}
    />
  );
}

interface StationFilterProps {
  value: string | null;
  onChange: (stationId: string | null) => void;
}

/** Only worth showing when the kitchen is split into stations. */
function StationFilter({ value, onChange }: StationFilterProps) {
  const t = useTranslations('kitchen');
  const { data: stations = [] } = useStations();
  if (stations.length < 2) return null;
  const chips = [
    { id: null, label: t('allStations') },
    ...stations.map(({ id, name }) => ({ id, label: name })),
  ];
  return <ChipGroup label={t('stations')} chips={chips} value={value} onChange={onChange} />;
}

interface ViewsProps {
  value: View;
  lineLabel: string;
  onChange: (view: View) => void;
}

function Views({ value, lineLabel, onChange }: ViewsProps) {
  const t = useTranslations('kitchen');
  const canEdit = useCan()('kitchen.edit');
  return (
    <Segmented<View>
      label={t('title')}
      value={value}
      options={[
        { value: 'line', label: lineLabel },
        { value: 'done', label: t('tabs.done') },
        ...(canEdit ? [{ value: 'supply' as const, label: t('tabs.supply') }] : []),
      ]}
      onChange={onChange}
    />
  );
}
