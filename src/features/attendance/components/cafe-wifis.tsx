import { Trash2, Wifi } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { Section } from '@/components/ui/section';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useAddWifi, useRemoveWifi, type PhoneRules } from '../api/use-phones';

/** The café's routers. A phone on one of them is at the café, even where GPS is weak. */
export function CafeWifis({ wifis }: { wifis: PhoneRules['wifis'] }) {
  const t = useTranslations('attendance.setup');
  const { onSuccess, onError, run } = useMutationFeedback();
  const [add, remove] = [useAddWifi(), useRemoveWifi()];
  return (
    <Section title={t('wifi')} hint={t('wifiHint')}>
      {wifis.length ? (
        <Panel>
          {wifis.map(({ id, name }, index) => (
            <ListRow
              key={id}
              title={name}
              isLast={index === wifis.length - 1}
              trailing={
                <IconButton
                  icon={Trash2}
                  label={t('removeWifi', { name })}
                  onPress={() => void run(remove.mutateAsync(id), t('wifiRemoved', { name }))}
                />
              }
            />
          ))}
        </Panel>
      ) : null}
      <Button
        variant="secondary"
        size="lg"
        icon={Wifi}
        label={t('addWifi')}
        isLoading={add.isPending}
        onPress={() =>
          add.mutate(undefined, {
            onSuccess: ({ name }) => onSuccess(t('wifiAdded', { name })),
            onError,
          })
        }
      />
    </Section>
  );
}
