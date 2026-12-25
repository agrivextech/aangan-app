import { useTranslations } from 'use-intl';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { useCleaning } from '../../api/use-house';
import type { Spot } from '../../lib/spot';

export interface SpotFieldsProps {
  spot: Spot;
  onChange: (spot: Spot) => void;
}

/** A room, or a place in words when it is not one. */
export function SpotFields({ spot, onChange }: SpotFieldsProps) {
  const t = useTranslations('hotel.house.spot');
  const { data: rooms = [] } = useCleaning();
  const options = [
    { value: '', label: t('notRoom') },
    ...rooms.map(({ roomId, number, roomType }) => ({
      value: roomId,
      label: number,
      detail: roomType,
    })),
  ];
  return (
    <>
      <Field label={t('room')}>
        <Select
          label={t('room')}
          value={spot.roomId}
          options={options}
          onChange={(roomId) => onChange({ ...spot, roomId })}
        />
      </Field>
      {spot.roomId ? null : (
        <TextField
          label={t('place')}
          placeholder={t('placeExample')}
          maxLength={80}
          value={spot.place}
          onChange={(place) => onChange({ ...spot, place })}
        />
      )}
    </>
  );
}
