import { Mail, MessageCircle, Phone } from 'lucide-react-native';
import { Linking } from 'react-native';
import { useTranslations } from 'use-intl';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { useProduct } from '@/lib/product/product-state';
import { useColors } from '@/theme/use-colors';
import { supportWays } from '../lib/support-ways';

const ICONS = { phone: Phone, whatsapp: MessageCircle, email: Mail };

/** How to reach the team. Nothing until it is set up. */
export function SupportPanel() {
  const t = useTranslations('supportContacts');
  const colors = useColors();
  const ways = supportWays(useProduct());
  if (!ways.length) return null;
  return (
    <Panel>
      {ways.map(({ way, text, url }, index) => {
        const Icon = ICONS[way];
        return (
          <ListRow
            key={way}
            title={t(way)}
            detail={text}
            leading={<Icon size={20} color={colors.brand} />}
            isLast={index === ways.length - 1}
            onPress={() => void Linking.openURL(url).catch(() => undefined)}
          />
        );
      })}
    </Panel>
  );
}
