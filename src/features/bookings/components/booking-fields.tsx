import { useTranslations } from 'use-intl';
import { ControlledField } from '@/components/ui/controlled-field';
import { DateField } from '@/components/ui/date-picker';
import { FormField } from '@/components/ui/form-field';
import { MoneyInput } from '@/components/ui/money-input';
import { Select } from '@/components/ui/select';
import { Row } from '@/components/ui/stack';
import { TimeField } from '@/components/ui/time-field';
import type { Table } from '@/features/tables';
import { DURATIONS } from '../schemas/booking.schema';
import type { BookingForm } from './booking-sheet';

export interface BookingFieldsProps {
  form: BookingForm;
  tables: Table[];
}

const HALF = { flex: 1 };

export function BookingFields({ form, tables }: BookingFieldsProps) {
  const t = useTranslations('bookings');
  const { control } = form;
  return (
    <>
      <FormField control={control} name="guestName" label={t('guestName')} />
      <FormField
        control={control}
        name="guestPhone"
        label={t('phone')}
        input={{ inputMode: 'tel' }}
      />
      <WhenFields form={form} />
      <SeatingFields form={form} tables={tables} />
      <FormField
        control={control}
        name="note"
        label={t('note')}
        isOptional
        input={{ multiline: true }}
      />
    </>
  );
}

function WhenFields({ form: { control } }: { form: BookingForm }) {
  const t = useTranslations('bookings');
  const stays = DURATIONS.map((value) => ({
    value,
    label: t('duration', { minutes: Number(value) }),
  }));
  return (
    <>
      <ControlledField control={control} name="date" label={t('day')}>
        {(picker) => <DateField {...picker} />}
      </ControlledField>
      <Row gap={3} align="flex-start">
        <ControlledField control={control} name="time" label={t('time')} style={HALF}>
          {(picker) => <TimeField {...picker} />}
        </ControlledField>
        <ControlledField control={control} name="durationMinutes" label={t('stay')} style={HALF}>
          {(picker) => <Select {...picker} options={stays} />}
        </ControlledField>
      </Row>
    </>
  );
}

function SeatingFields({ form: { control }, tables }: BookingFieldsProps) {
  const t = useTranslations('bookings');
  const options = [
    { value: '', label: t('noTable') },
    ...tables.map(({ id, name, seats }) => ({
      value: id,
      label: t('tableOption', { name, seats }),
    })),
  ];
  return (
    <>
      <Row gap={3} align="flex-start">
        <FormField
          control={control}
          name="guests"
          label={t('guests')}
          input={{ inputMode: 'numeric' }}
          style={HALF}
        />
        <FormField
          control={control}
          name="deposit"
          label={t('depositRs')}
          as={MoneyInput}
          style={HALF}
        />
      </Row>
      <ControlledField control={control} name="tableId" label={t('table')} hint={t('tableHint')}>
        {(picker) => <Select {...picker} options={options} />}
      </ControlledField>
    </>
  );
}
