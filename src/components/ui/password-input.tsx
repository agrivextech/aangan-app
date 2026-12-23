import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { useTranslations } from 'use-intl';
import { useColors } from '@/theme/use-colors';
import { Input, type InputProps } from './input';

/** Hidden by default, with an eye to check what was typed. */
export function PasswordInput(props: InputProps) {
  const t = useTranslations('app.signIn');
  const colors = useColors();
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;
  return (
    <Input
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={!isShown}
      after={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(isShown ? 'hide' : 'show')}
          hitSlop={12}
          onPress={() => setIsShown(!isShown)}
        >
          <Icon size={20} color={colors.inkMuted} />
        </Pressable>
      }
      {...props}
    />
  );
}
