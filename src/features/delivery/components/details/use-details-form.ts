import { useState } from 'react';
import { type Customer, useQuickCustomer } from '@/features/customers';
import type { DeliveryDetails } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { type DetailsDraft, cleanPhone, detailsProblems, toDetails } from '../../lib/details';

export interface DetailsFormOptions {
  draft: DetailsDraft;
  onChange: (draft: DetailsDraft) => void;
  onDone: (details: DeliveryDetails) => void;
}

/** Problems show once the cashier tries to continue, not while they are still typing. */
export function useDetailsForm({ draft, onChange, onDone }: DetailsFormOptions) {
  const [isTried, setIsTried] = useState(false);
  const quick = useQuickCustomer();
  const feedback = useMutationFeedback();
  const problems = detailsProblems(draft);
  const set = (change: Partial<DetailsDraft>) => onChange({ ...draft, ...change });
  const pickCustomer = (customer: Customer) => {
    const saved = customer.addresses.find((a) => a.isDefault) ?? customer.addresses[0];
    set({
      customerId: customer.id,
      name: customer.name,
      phone: customer.phone ?? draft.phone,
      address: draft.address || saved?.address || '',
      savedAddresses: customer.addresses.map((a) => a.address),
    });
  };
  // A new guest with a name is saved, so next time their phone finds them.
  const customerIdFor = async () => {
    if (draft.customerId || !draft.name.trim() || !draft.phone.trim()) return undefined;
    const body = { name: draft.name.trim(), phone: cleanPhone(draft.phone) };
    return (await quick.mutateAsync(body)).id;
  };
  const submit = async () => {
    setIsTried(true);
    if (problems.length > 0) return;
    try {
      onDone(toDetails(draft, await customerIdFor()));
    } catch (error) {
      feedback.onError(error);
    }
  };
  return {
    draft,
    set,
    pickCustomer,
    submit,
    isSaving: quick.isPending,
    problemOf: (field: (typeof problems)[number]) => isTried && problems.includes(field),
  };
}

export type DetailsForm = ReturnType<typeof useDetailsForm>;
