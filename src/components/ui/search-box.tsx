import { Search, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable } from 'react-native';
import { useTranslations } from 'use-intl';
import { useColors } from '@/theme/use-colors';
import { Input } from './input';

export interface SearchBoxProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Shown while the box is empty, where the clear button goes later. */
  action?: ReactNode;
}

export function SearchBox({ label, value, onChange, placeholder, action }: SearchBoxProps) {
  const t = useTranslations('app');
  const colors = useColors();
  return (
    <Input
      accessibilityLabel={label}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      autoCorrect={false}
      returnKeyType="search"
      before={<Search size={18} color={colors.inkFaint} />}
      after={
        value ? (
          <Pressable accessibilityLabel={t('clear')} hitSlop={12} onPress={() => onChange('')}>
            <X size={18} color={colors.inkMuted} />
          </Pressable>
        ) : (
          action
        )
      }
    />
  );
}
