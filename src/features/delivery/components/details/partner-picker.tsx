import { useTranslations } from 'use-intl';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { useDeliveryPartners } from '../../api/use-delivery-data';
import type { DetailsForm } from './use-details-form';

const OWN_RIDER = '';

/** Shown only when the business works with delivery apps. */
export function PartnerPicker({ form }: { form: DetailsForm }) {
  const t = useTranslations('delivery.details');
  const { data = [] } = useDeliveryPartners();
  // Only partners still in use can bring new orders.
  const partners = data.filter((partner) => partner.isActive);
  if (!partners.length) return null;
  const { partnerId, partnerRef } = form.draft;
  return (
    <>
      <Field label={t('whoDelivers')}>
        <Select
          label={t('whoDelivers')}
          value={partnerId ?? OWN_RIDER}
          options={[
            { value: OWN_RIDER, label: t('ownRider') },
            ...partners.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          onChange={(id) => form.set({ partnerId: id || null })}
        />
      </Field>
      {partnerId ? (
        <TextField
          isOptional
          label={t('partnerRef')}
          maxLength={60}
          value={partnerRef}
          onChange={(value) => form.set({ partnerRef: value })}
        />
      ) : null}
    </>
  );
}
