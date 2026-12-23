import { UserRound } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { Row } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { type Customer, useCustomerSearch } from '@/features/customers';
import { useColors } from '@/theme/use-colors';
import type { DetailsForm } from './use-details-form';

const MATCHES_SHOWN = 3;
const FORGET = { customerId: null, savedAddresses: [] };

/** The phone comes first: a regular guest's number brings back their name and address. */
export function CustomerFields({ form }: { form: DetailsForm }) {
  const t = useTranslations('delivery.details');
  const tf = useTranslations('form');
  const { phone, name, customerId } = form.draft;
  return (
    <>
      <TextField
        label={t('phone')}
        error={form.problemOf('phone') ? tf('phone') : undefined}
        value={phone}
        onChange={(value) => form.set({ phone: value, ...FORGET })}
        input={{ inputMode: 'tel', autoComplete: 'off' }}
      />
      {customerId ? (
        <PickedCustomer name={name} onClear={() => form.set({ name: '', ...FORGET })} />
      ) : (
        <>
          <Matches phone={phone} onPick={form.pickCustomer} />
          <TextField
            isOptional
            label={t('name')}
            hint={t('nameHint')}
            maxLength={120}
            value={name}
            onChange={(value) => form.set({ name: value })}
          />
        </>
      )}
    </>
  );
}

function PickedCustomer({ name, onClear }: { name: string; onClear: () => void }) {
  const t = useTranslations('delivery.details');
  const colors = useColors();
  return (
    <Row gap={2}>
      <UserRound size={18} color={colors.brand} />
      <Txt weight="medium" style={{ flex: 1 }}>
        {name}
      </Txt>
      <Button variant="ghost" label={t('notThem')} onPress={onClear} />
    </Row>
  );
}

function Matches({ phone, onPick }: { phone: string; onPick: (customer: Customer) => void }) {
  const t = useTranslations('delivery.details');
  const { data = [] } = useCustomerSearch(phone);
  const matches = phone.trim().length >= 2 ? data.slice(0, MATCHES_SHOWN) : [];
  if (!matches.length) return null;
  return (
    <Panel accessibilityLabel={t('matches')}>
      {matches.map((customer) => (
        <ListRow
          key={customer.id}
          title={customer.name}
          detail={customer.phone ?? undefined}
          onPress={() => onPick(customer)}
        />
      ))}
    </Panel>
  );
}
