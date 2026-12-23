import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTranslations } from 'use-intl';
import { Stack } from './stack';
import { Txt } from './txt';

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  isOptional?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** A control with its label above and its hint, or what is wrong, below. */
export function Field({ label, hint, error, isOptional, style, children }: FieldProps) {
  const t = useTranslations('common');
  return (
    <Stack gap={1.5} style={style}>
      <Txt size="sm" weight="medium">
        {label}
        {isOptional ? (
          <Txt size="sm" tone="inkFaint">
            {`  ${t('optional')}`}
          </Txt>
        ) : null}
      </Txt>
      {children}
      {error ? (
        <Txt size="sm" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </Txt>
      ) : hint ? (
        <Txt size="sm" tone="inkMuted">
          {hint}
        </Txt>
      ) : null}
    </Stack>
  );
}
