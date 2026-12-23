import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import type { Table } from '@/features/tables';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSaveBooking } from '../api/use-bookings';
import {
  bookingSchema,
  toBookingInput,
  toBookingValues,
  type BookingParsed,
  type BookingValues,
} from '../schemas/booking.schema';
import type { Booking } from '../types';
import { BookingFields } from './booking-fields';

export type BookingForm = UseFormReturn<BookingValues, unknown, BookingParsed>;

export interface BookingSheetProps {
  booking: Booking | null;
  date: string;
  tables: Table[];
  onClose: () => void;
}

/** Mounted while it is open, so every booking starts from its own values. */
export function BookingSheet(props: BookingSheetProps) {
  const { booking, tables, onClose } = props;
  const t = useTranslations('bookings');
  const tc = useTranslations('common');
  const { form, submit, isPending } = useBookingForm(props);
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={booking ? t('editTitle', { name: booking.guestName }) : t('addTitle')}
      confirmLabel={booking ? tc('saveChanges') : t('add')}
      isPending={isPending}
      onConfirm={() => void submit()}
    >
      <BookingFields form={form} tables={tables} />
    </ConfirmSheet>
  );
}

function useBookingForm({ booking, date, onClose }: BookingSheetProps) {
  const t = useTranslations('bookings');
  const save = useSaveBooking();
  const { run } = useMutationFeedback();
  const form: BookingForm = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: toBookingValues(booking, date),
  });
  const submit = form.handleSubmit(async (values) => {
    const task = save.mutateAsync({ id: booking?.id, body: toBookingInput(values) });
    if (await run(task, t('saved', { name: values.guestName }))) onClose();
  });
  return { form, submit, isPending: save.isPending };
}
