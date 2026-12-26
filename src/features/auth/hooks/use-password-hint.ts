import { useTranslations } from 'use-intl';
import { useMe } from '../api/use-me';

const SHORTEST = 8;

/** What this business asks of a password. The API has the last word. */
export function usePasswordHint(): string {
  const t = useTranslations('form');
  const rule = useMe().data?.passwordRule;
  return t(rule?.needsMix ? 'passwordRuleMix' : 'passwordRule', {
    length: rule?.length ?? SHORTEST,
  });
}
