import { MapPin } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Section } from '@/components/ui/section';
import { Txt } from '@/components/ui/txt';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSavePlace, type PhoneRules } from '../api/use-phones';

/** Saved from where the manager is standing, so nobody has to find it on a map. */
export function CafePlace({ place }: { place: PhoneRules['place'] }) {
  const t = useTranslations('attendance.setup');
  const { run } = useMutationFeedback();
  const save = useSavePlace();
  return (
    <Section title={t('place')} hint={t('placeHint')}>
      <Txt tone={place ? 'success' : 'inkMuted'}>{t(place ? 'placeSaved' : 'placeMissing')}</Txt>
      <Button
        variant="secondary"
        size="lg"
        icon={MapPin}
        label={t(place ? 'savePlaceAgain' : 'savePlace')}
        isLoading={save.isPending}
        onPress={() => void run(save.mutateAsync(), t('placeSaved'))}
      />
    </Section>
  );
}
