import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';
import { type Photo, PhotoListField } from '@/features/files';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useReportRepair } from '../../api/use-house';
import { PRIORITIES, repairBody } from '../../lib/spot';
import type { RepairPriority } from '../../types';
import { SpotFields } from './spot-fields';

const MOST_PHOTOS = 4;

export interface ReportSheetProps {
  /** Known when it is reported from the room's own card. */
  roomId?: string;
  onClose: () => void;
}

/** Something broken, said in a line and shown in a photo. */
export function ReportSheet({ roomId = '', onClose }: ReportSheetProps) {
  const t = useTranslations('hotel.repairs');
  const [spot, setSpot] = useState({ roomId, place: '' });
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<RepairPriority>('NORMAL');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const report = useReportRepair();
  const { run } = useMutationFeedback();
  const body = repairBody({ ...spot, title, priority, imageIds: photos.map(({ id }) => id) });
  const submit = async () => {
    if (body && (await run(report.mutateAsync(body), t('asked')))) onClose();
  };
  return (
    <Sheet
      isOpen
      onClose={onClose}
      title={t('add')}
      footer={
        <Button
          isWide
          label={t('submit')}
          isDisabled={!body}
          isLoading={report.isPending}
          onPress={() => void submit()}
        />
      }
    >
      <TextField label={t('what')} maxLength={120} value={title} onChange={setTitle} />
      {roomId ? null : <SpotFields spot={spot} onChange={setSpot} />}
      <PriorityField value={priority} onChange={setPriority} />
      <PhotoListField
        label={t('photos')}
        hint={t('photosHint')}
        max={MOST_PHOTOS}
        value={photos}
        onChange={setPhotos}
      />
    </Sheet>
  );
}

interface PriorityFieldProps {
  value: RepairPriority;
  onChange: (value: RepairPriority) => void;
}

function PriorityField({ value, onChange }: PriorityFieldProps) {
  const t = useTranslations('hotel.repairs');
  return (
    <Field label={t('priority')}>
      <Select
        label={t('priority')}
        value={value}
        options={PRIORITIES.map((key) => ({ value: key, label: t(`priorities.${key}`) }))}
        onChange={(next) => onChange(next as RepairPriority)}
      />
    </Field>
  );
}
