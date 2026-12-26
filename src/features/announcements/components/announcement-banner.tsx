import { Megaphone } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Banner } from '@/components/layout/banners';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Txt } from '@/components/ui/txt';
import { useOwnLanguage } from '@/i18n/use-own-language';
import { type Announcement, useAnnouncements, usePutAway } from '../api/use-announcements';

/** One at a time, the urgent ones first, until this person puts it away. */
export function AnnouncementBanner() {
  const t = useTranslations('announcements');
  const own = useOwnLanguage();
  const { data = [] } = useAnnouncements();
  const [open, setOpen] = useState<Announcement | null>(null);
  const [first] = data;
  return (
    <>
      {first ? (
        <Banner
          icon={Megaphone}
          tone={first.isUrgent ? 'warning' : 'brand'}
          text={own(first.titleEn, first.titleNe)}
          action={
            <Button
              size="sm"
              variant="secondary"
              label={t('read')}
              onPress={() => setOpen(first)}
            />
          }
        />
      ) : null}
      {open ? <AnnouncementSheet announcement={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

interface AnnouncementSheetProps {
  announcement: Announcement;
  onClose: () => void;
}

function AnnouncementSheet({ announcement, onClose }: AnnouncementSheetProps) {
  const t = useTranslations('announcements');
  const own = useOwnLanguage();
  const putAway = usePutAway();
  const done = () => {
    putAway.mutate(announcement.id);
    onClose();
  };
  return (
    <Sheet
      isOpen
      onClose={onClose}
      title={own(announcement.titleEn, announcement.titleNe)}
      description={t('from')}
      footer={<Button label={t('done')} onPress={done} />}
    >
      <Txt>{own(announcement.bodyEn, announcement.bodyNe)}</Txt>
    </Sheet>
  );
}
