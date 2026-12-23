import { ArrowLeft } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { MoneyInput } from '@/components/ui/money-input';
import { Row, Stack } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';
import { Txt } from '@/components/ui/txt';
import { PhotoListField } from '@/features/files';
import { useBackHandler } from '@/hooks/use-back-handler';
import { useReceiveForm, type ReceiveFormProps } from '../../hooks/use-receive-form';
import { MAX_PHOTOS } from '../../lib/arrival';
import type { PurchaseOrder } from '../../types';
import { ShelfPage } from '../shared/shelf-page';
import { StoreField } from '../shared/store-field';
import { ArrivedItem } from './arrived-item';

/** Check what came against what was ordered, then take it into the store. */
export function ReceiveForm(props: ReceiveFormProps) {
  const { order, stores, onClose } = props;
  const t = useTranslations('stock.receive');
  const form = useReceiveForm(props);
  useBackHandler(true, onClose);
  return (
    <ShelfPage
      submitLabel={t('submit')}
      isValid={form.isValid}
      isPending={form.isPending}
      onSubmit={form.submit}
    >
      <OrderHeading order={order} onBack={onClose} />
      <Stack gap={2.5}>
        {order.lines.map((line, index) => (
          <ArrivedItem
            key={line.stockItemId}
            line={line}
            row={form.rows[index]!}
            onChange={(patch) => form.setRow(index, patch)}
          />
        ))}
      </Stack>
      <StoreField
        label={t('store')}
        stores={stores}
        value={form.storeId}
        onChange={form.setStoreId}
      />
      <BillFields form={form} />
      {form.isValid ? null : <Txt tone="danger">{t('unreadable')}</Txt>}
    </ShelfPage>
  );
}

function OrderHeading({ order, onBack }: { order: PurchaseOrder; onBack: () => void }) {
  const t = useTranslations('stock.receive');
  return (
    <>
      <Row>
        <Button variant="ghost" icon={ArrowLeft} label={t('back')} onPress={onBack} />
      </Row>
      <Stack>
        <Txt size="lg" weight="semibold" accessibilityRole="header">
          {order.supplier}
        </Txt>
        <Txt tone="inkMuted">{t('checkHint', { number: order.number })}</Txt>
      </Stack>
    </>
  );
}

function BillFields({ form }: { form: ReturnType<typeof useReceiveForm> }) {
  const t = useTranslations('stock.receive');
  return (
    <>
      <TextField
        label={t('invoiceNo')}
        isOptional
        maxLength={40}
        value={form.invoiceNo}
        onChange={form.setInvoiceNo}
      />
      <Field label={t('vat')} hint={t('vatHint')} isOptional>
        <MoneyInput accessibilityLabel={t('vat')} value={form.vat} onChangeText={form.setVat} />
      </Field>
      <PhotoListField
        label={t('photos')}
        hint={t('photosHint')}
        max={MAX_PHOTOS}
        value={form.photos}
        onChange={form.setPhotos}
      />
    </>
  );
}
