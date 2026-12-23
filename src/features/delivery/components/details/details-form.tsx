import { useTranslations } from 'use-intl';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { ScrollBody } from '@/components/ui/scroll-body';
import { HOME_PATHS } from '@/features/orders';
import { CustomerFields } from './customer-fields';
import { PartnerPicker } from './partner-picker';
import { PlaceFields } from './place-fields';
import { type DetailsFormOptions, useDetailsForm } from './use-details-form';

/** Where the order goes, taken before the menu so the kitchen ticket can carry it. */
export function DetailsForm(options: DetailsFormOptions) {
  const t = useTranslations('delivery.details');
  const form = useDetailsForm(options);
  return (
    <Screen
      title={t('title')}
      backTo={HOME_PATHS.DELIVERY}
      footer={
        <ScreenFooter>
          <Button
            size="lg"
            label={t('toMenu')}
            isLoading={form.isSaving}
            onPress={() => void form.submit()}
          />
        </ScreenFooter>
      }
    >
      <ScrollBody>
        <PartnerPicker form={form} />
        <CustomerFields form={form} />
        <PlaceFields form={form} />
      </ScrollBody>
    </Screen>
  );
}
