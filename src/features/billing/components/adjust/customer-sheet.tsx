import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Button } from '@/components/ui/button';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { SearchBox } from '@/components/ui/search-box';
import { Sheet } from '@/components/ui/sheet';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { BirthdayBadge, useCustomerSearch } from '@/features/customers';
import type { Customer } from '../../types';
import { QuickCustomer } from './quick-customer';

const MIN_SEARCH = 2;

export interface CustomerSheetProps {
  current?: Customer;
  onClose: () => void;
  onChange: (customer: Customer | undefined) => void;
}

/** Find the guest by name or phone; a new guest can be added without leaving the bill. */
export function CustomerSheet({ current, onClose, onChange }: CustomerSheetProps) {
  const t = useTranslations('billing.customer');
  const [search, setSearch] = useState('');
  const { data: found = [], isFetched } = useCustomerSearch(search);
  const hasSearched = search.trim().length >= MIN_SEARCH && isFetched;
  const remove = current ? (
    <Button
      isWide
      variant="secondary"
      size="lg"
      label={t('remove', { name: current.name })}
      onPress={() => onChange(undefined)}
    />
  ) : undefined;
  return (
    <Sheet isOpen onClose={onClose} title={t('title')} description={t('hint')} footer={remove}>
      <Stack gap={4}>
        <SearchBox
          label={t('search')}
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={setSearch}
        />
        {hasSearched && found.length ? <Results customers={found} onPick={onChange} /> : null}
        {hasSearched && !found.length ? <Txt tone="inkMuted">{t('none')}</Txt> : null}
        {hasSearched ? <QuickCustomer key={search} search={search} onAdded={onChange} /> : null}
      </Stack>
    </Sheet>
  );
}

interface ResultsProps {
  customers: Customer[];
  onPick: (customer: Customer) => void;
}

function Results({ customers, onPick }: ResultsProps) {
  const t = useTranslations('billing.customer');
  return (
    <Panel>
      {customers.map((customer) => (
        <ListRow
          key={customer.id}
          title={customer.name}
          detail={customer.phone ?? t('noPhone')}
          trailing={<Standing customer={customer} />}
          onPress={() => onPick(customer)}
        />
      ))}
    </Panel>
  );
}

/** What the guest brings to the bill: a birthday, points, or credit still owed. */
function Standing({ customer }: { customer: Customer }) {
  const t = useTranslations('billing.customer');
  return (
    <Stack align="flex-end">
      <BirthdayBadge customer={customer} />
      <Txt size="sm" tone="inkMuted">
        {t('points', { points: customer.loyaltyPoints })}
      </Txt>
      {customer.balance > 0 ? (
        <Row gap={1}>
          <Txt size="sm" tone="danger">
            {t('owes')}
          </Txt>
          <Amount paisa={customer.balance} size="sm" tone="danger" />
        </Row>
      ) : null}
    </Stack>
  );
}
