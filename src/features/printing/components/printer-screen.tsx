import { Printer } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { CheckRow } from '@/components/ui/check-row';
import { Field } from '@/components/ui/field';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Segmented } from '@/components/ui/segmented';
import { Txt } from '@/components/ui/txt';
import { toast } from '@/components/ui/toast-store';
import { invoiceBytes } from '../escpos/invoice';
import {
  type Connection,
  hasPrinter,
  savePrinterSettings,
  usePrinterSettings,
} from '../lib/printer-settings';
import { useProductName } from '@/lib/product/product-state';
import { sampleTicket } from '../lib/sample-ticket';
import { sendToPrinter } from '../lib/send-to-printer';
import { BluetoothField, NetworkField } from './printer-fields';

const CONNECTIONS = ['none', 'network', 'bluetooth'] as const satisfies Connection[];

/** Which receipt printer this phone uses, and what it prints there. */
export function PrinterScreen() {
  const t = useTranslations('printing');
  const settings = usePrinterSettings();
  const { connection } = settings;
  return (
    <Screen
      title={t('title')}
      backTo="/more"
      footer={
        <ScreenFooter>
          <TestButton isDisabled={!hasPrinter(settings)} />
        </ScreenFooter>
      }
    >
      <ScrollBody>
        <Txt tone="inkMuted">{t('description')}</Txt>
        <Field label={t('connection')}>
          <Segmented
            label={t('connection')}
            value={connection}
            options={CONNECTIONS.map((value) => ({ value, label: t(`connections.${value}`) }))}
            onChange={(next) => savePrinterSettings({ connection: next })}
          />
        </Field>
        {connection === 'network' ? <NetworkField /> : null}
        {connection === 'bluetooth' ? <BluetoothField /> : null}
        {connection === 'none' ? null : <WhatPrints />}
      </ScrollBody>
    </Screen>
  );
}

function WhatPrints() {
  const t = useTranslations('printing');
  const { paper, bills, kitchen } = usePrinterSettings();
  return (
    <>
      <Field label={t('paper')}>
        <Segmented
          label={t('paper')}
          value={paper === 58 ? '58' : '80'}
          options={(['80', '58'] as const).map((value) => ({ value, label: `${value} mm` }))}
          onChange={(next) => savePrinterSettings({ paper: next === '58' ? 58 : 80 })}
        />
      </Field>
      <CheckRow
        label={t('bills.label')}
        detail={t('bills.hint')}
        isChecked={bills}
        onChange={(next) => savePrinterSettings({ bills: next })}
      />
      <CheckRow
        label={t('kitchen.label')}
        detail={t('kitchen.hint')}
        isChecked={kitchen}
        onChange={(next) => savePrinterSettings({ kitchen: next })}
      />
    </>
  );
}

function TestButton({ isDisabled }: { isDisabled: boolean }) {
  const t = useTranslations('printing');
  const [isPrinting, setIsPrinting] = useState(false);
  const paper = usePrinterSettings((settings) => settings.paper);
  const product = useProductName();
  const print = async () => {
    setIsPrinting(true);
    try {
      await sendToPrinter(invoiceBytes(sampleTicket(product), paper));
      toast.success(t('tested'));
    } catch {
      toast.error(t('unreachable'));
    }
    setIsPrinting(false);
  };
  return (
    <Button
      size="lg"
      variant="secondary"
      icon={Printer}
      label={t('test')}
      isDisabled={isDisabled}
      isLoading={isPrinting}
      onPress={() => void print()}
    />
  );
}
