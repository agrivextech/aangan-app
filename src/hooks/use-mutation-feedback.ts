import { toast } from '@/components/ui/toast-store';
import { useErrorMessage } from '@/i18n/use-error-message';

/** Shared toasts for saving changes: a short success line, or the API's error in words. */
export function useMutationFeedback() {
  const errorMessage = useErrorMessage();
  const onSuccess = (message: string) => toast.success(message);
  const onError = (error: unknown) => toast.error(errorMessage(error));
  return {
    onSuccess,
    onError,
    /**
     * Awaits a `mutateAsync` and toasts the outcome; resolves true when it succeeded.
     * Unlike `mutate` callbacks, this still runs when the row that started it is gone.
     */
    run: async (task: Promise<unknown>, message: string): Promise<boolean> => {
      try {
        await task;
        onSuccess(message);
        return true;
      } catch (error) {
        onError(error);
        return false;
      }
    },
  };
}
