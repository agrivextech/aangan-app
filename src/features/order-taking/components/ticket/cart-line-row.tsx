import { MessageSquarePlus } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { IconButton } from '@/components/ui/icon-button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Row, Stack } from '@/components/ui/stack';
import { courseOf, lineTotal, partsOf, type CartLine } from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { CoursePick } from './course-pick';
import { LineText } from './line-text';

export interface CartLineRowProps {
  line: CartLine;
  onQuantity: (clientId: string, quantity: number) => void;
  onEditNote: (line: CartLine) => void;
  /** Missing for counter orders, which have no courses. */
  onCourse?: (clientId: string, course: number) => void;
}

/** An unsent pick: the quantity can go to zero to take it off. */
export function CartLineRow({ line, onQuantity, onEditNote, onCourse }: CartLineRowProps) {
  const t = useTranslations('order.ticket');
  const localName = useLocalName();
  const colors = useColors();
  const name = localName(line);
  return (
    <Stack gap={1} style={[styles.row, { borderColor: colors.line }]}>
      <Row gap={3} align="flex-start">
        <LineText name={name} addons={line.addons} parts={partsOf(line)} note={line.note} />
        <Amount paisa={lineTotal(line)} weight="medium" />
      </Row>
      <Row gap={1}>
        <IconButton
          icon={MessageSquarePlus}
          label={line.note ? t('editNote') : t('addNote')}
          onPress={() => onEditNote(line)}
        />
        {onCourse ? (
          <CoursePick
            course={courseOf(line)}
            onChange={(course) => onCourse(line.clientId, course)}
          />
        ) : null}
        <Row justify="flex-end" isGrowing>
          <QuantityStepper
            name={name}
            min={0}
            value={line.quantity}
            onChange={(quantity) => onQuantity(line.clientId, quantity)}
          />
        </Row>
      </Row>
    </Stack>
  );
}

const styles = StyleSheet.create({
  row: {
    borderBottomWidth: 1,
    paddingLeft: space(4),
    paddingRight: space(3),
    paddingVertical: space(3),
  },
});
