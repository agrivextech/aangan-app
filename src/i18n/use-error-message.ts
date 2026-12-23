import { useTranslations } from 'use-intl';
import { isApiError, NETWORK_ERROR_CODE, UNKNOWN_ERROR_CODE } from '@/lib/api/api-error';
import type en from './messages/en.json';

type ErrorCode = keyof (typeof en)['errors'];

/** Maps any thrown error to a translated sentence, keyed by the API's error `code`. */
export function useErrorMessage(): (error: unknown) => string {
  const t = useTranslations('errors');
  return (error) => {
    const code = isApiError(error) ? error.code : toCode(error);
    return t.has(code as ErrorCode) ? t(code as ErrorCode) : t(UNKNOWN_ERROR_CODE);
  };
}

function toCode(error: unknown): string {
  return error instanceof TypeError ? NETWORK_ERROR_CODE : UNKNOWN_ERROR_CODE;
}
