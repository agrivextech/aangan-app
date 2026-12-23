import { RefreshCw } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Note } from '@/components/ui/note';
import { Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { usePairedPrinters } from '../hooks/use-paired-printers';
import { parsePrinterAddress } from '../lib/printer-address';
import { savePrinterSettings, usePrinterSettings } from '../lib/printer-settings';

/** For a printer on the café's Wi-Fi or plugged into its router. */
export function NetworkField() {
  const t = useTranslations('printing');
  const address = usePrinterSettings((settings) => settings.networkAddress);
  const isWrong = address.trim() !== '' && !parsePrinterAddress(address);
  return (
    <TextField
      label={t('address')}
      hint={t('addressHint')}
      error={isWrong ? t('addressWrong') : undefined}
      placeholder="192.168.1.50"
      maxLength={21}
      value={address}
      onChange={(networkAddress) => savePrinterSettings({ networkAddress })}
      input={{ keyboardType: 'numbers-and-punctuation', autoComplete: 'off', autoCorrect: false }}
    />
  );
}

/** For a printer already paired in the phone's settings. */
export function BluetoothField() {
  const t = useTranslations('printing');
  const address = usePrinterSettings((settings) => settings.bluetoothAddress);
  const { data = [], isError, isFetched, isFetching, refetch } = usePairedPrinters(true);
  return (
    <>
      <Field label={t('paired')} hint={t('pairedHint')}>
        <Select
          label={t('paired')}
          value={address}
          placeholder={t('pickPrinter')}
          options={data.map((device) => ({ value: device.address, label: device.name }))}
          onChange={(bluetoothAddress) => savePrinterSettings({ bluetoothAddress })}
        />
      </Field>
      {isFetched && !data.length ? (
        <Note tone="warning" text={t(isError ? 'bluetoothOff' : 'nonePaired')} />
      ) : null}
      <Button
        variant="secondary"
        icon={RefreshCw}
        label={t('lookAgain')}
        isLoading={isFetching}
        onPress={() => void refetch()}
      />
    </>
  );
}
