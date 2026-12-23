import { Phone } from 'lucide-react-native';
import { Linking, Pressable } from 'react-native';
import { useColors } from '@/theme/use-colors';
import { Row } from './stack';
import { Txt } from './txt';

/** Tapping the number opens the dialler. */
export function PhoneLink({ phone }: { phone: string }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="link"
      hitSlop={10}
      onPress={() => void Linking.openURL(`tel:${phone}`)}
    >
      <Row gap={1.5}>
        <Phone size={16} color={colors.brand} />
        <Txt weight="medium" tone="brand" isNumeric>
          {phone}
        </Txt>
      </Row>
    </Pressable>
  );
}
