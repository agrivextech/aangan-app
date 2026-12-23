import { useTranslations } from 'use-intl';
import type en from './messages/en.json';

export type FormIssue = keyof (typeof en)['form'];

/** Zod schemas use issue keys as messages; this turns a key into the sentence to show. */
export function useFormIssue(): (message: string | undefined) => string | undefined {
  const t = useTranslations('form');
  return (message) => {
    if (!message) return undefined;
    return t.has(message as FormIssue) ? t(message as FormIssue) : t('invalid');
  };
}
