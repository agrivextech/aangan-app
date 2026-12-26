import { FileText, Mail, MessageCircle, Phone } from 'lucide-react-native';
import { useState } from 'react';
import { Linking } from 'react-native';
import { useTranslations } from 'use-intl';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { useOwnLanguage } from '@/i18n/use-own-language';
import type { Product } from '@/lib/product/product';
import { useProduct } from '@/lib/product/product-state';
import { useColors } from '@/theme/use-colors';
import { supportWays } from '../lib/support-ways';
import { LegalSheet } from './legal-sheet';

const ICONS = { phone: Phone, whatsapp: MessageCircle, email: Mail };

/** How to reach the team, and its privacy policy and terms. Nothing until they are set up. */
export function SupportPanel() {
  const t = useTranslations('supportContacts');
  const own = useOwnLanguage();
  const colors = useColors();
  const product = useProduct();
  const [open, setOpen] = useState<Product['legalPages'][number] | null>(null);
  const rows = [
    ...supportWays(product).map(({ way, text, url }) => ({
      ...{ key: way, title: t(way), detail: text, Icon: ICONS[way] },
      onPress: () => void Linking.openURL(url).catch(() => undefined),
    })),
    ...product.legalPages.map((page) => ({
      ...{ key: page.code, title: own(page.titleEn, page.titleNe), detail: undefined },
      ...{ Icon: FileText, onPress: () => setOpen(page) },
    })),
  ];
  if (!rows.length) return null;
  return (
    <Panel>
      {rows.map(({ key, Icon, ...row }, index) => (
        <ListRow
          key={key}
          {...row}
          leading={<Icon size={20} color={colors.brand} />}
          isLast={index === rows.length - 1}
        />
      ))}
      {open ? <LegalSheet page={open} onClose={() => setOpen(null)} /> : null}
    </Panel>
  );
}
