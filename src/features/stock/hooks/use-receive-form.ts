import { useState } from 'react';
import { useTranslations } from 'use-intl';
import type { Photo } from '@/features/files';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import { useReceiveOrder } from '../api/use-orders';
import { toArrivedRows, toPurchase, type ArrivedRow } from '../lib/arrival';
import type { PurchaseOrder, ShelfStore } from '../types';

export interface ReceiveFormProps {
  order: PurchaseOrder;
  stores: ShelfStore[];
  onClose: () => void;
}

export function useReceiveForm({ order, stores, onClose }: ReceiveFormProps) {
  const t = useTranslations('stock.receive');
  const receive = useReceiveOrder();
  const { run } = useMutationFeedback();
  const [rows, setRows] = useState(() => toArrivedRows(order));
  const [storeId, setStoreId] = useState(stores[0]?.id ?? '');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [vat, setVat] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const body = toPurchase(order, rows, {
    invoiceNo,
    vat,
    today: kathmanduToday(),
    photoFileIds: photos.map((photo) => photo.id),
  });
  const submit = async () => {
    if (body && (await run(receive.mutateAsync({ ...body, storeId }), t('done')))) onClose();
  };
  return {
    ...{
      rows,
      storeId,
      setStoreId,
      invoiceNo,
      setInvoiceNo,
      vat,
      setVat,
      photos,
      setPhotos,
      submit,
    },
    setRow: (index: number, patch: Partial<ArrivedRow>) =>
      setRows((now) => now.map((row, at) => (at === index ? { ...row, ...patch } : row))),
    isValid: body !== null,
    isPending: receive.isPending,
  };
}
