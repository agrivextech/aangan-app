import { useState, type ReactNode, type Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { control, font, radius, space, type } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface InputProps extends Omit<TextInputProps, 'ref'> {
  ref?: Ref<TextInputInstance>;
  isInvalid?: boolean;
  isNumeric?: boolean;
  /** Inside the box, before or after the text. */
  before?: ReactNode;
  after?: ReactNode;
}

export function Input(props: InputProps) {
  const { isInvalid, isNumeric, before, after, style, multiline, ...rest } = props;
  const colors = useColors();
  const [isFocused, setIsFocused] = useState(false);
  const border = isInvalid ? colors.danger : isFocused ? colors.brand : colors.lineStrong;
  return (
    <View
      style={[
        styles.box,
        { backgroundColor: colors.surface, borderColor: border },
        multiline && styles.tall,
      ]}
    >
      {before}
      <TextInput
        placeholderTextColor={colors.inkFaint}
        selectionColor={colors.brand}
        multiline={multiline}
        {...rest}
        onFocus={(event) => (setIsFocused(true), props.onFocus?.(event))}
        onBlur={(event) => (setIsFocused(false), props.onBlur?.(event))}
        style={[
          styles.text,
          { color: colors.ink },
          isNumeric && styles.numeric,
          multiline && styles.lines,
          style,
        ]}
      />
      {after}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    minHeight: control.md,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
  },
  tall: { alignItems: 'flex-start', minHeight: 84 },
  text: {
    flex: 1,
    minWidth: 0,
    fontFamily: font.regular,
    fontSize: type.md.fontSize,
    paddingVertical: space(2),
    outlineWidth: 0,
  },
  numeric: { textAlign: 'right', fontVariant: ['tabular-nums'] },
  lines: { textAlignVertical: 'top' },
});
