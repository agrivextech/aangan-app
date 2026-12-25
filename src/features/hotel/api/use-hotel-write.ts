import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hotelKeys } from './keys';

/** Any change can move a room between lists, so all of them are read again. */
export function useHotelWrite<Input>(mutationFn: (input: Input) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    // Someone else may have been first, so a refusal reads the lists again too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: hotelKeys.all() }),
  });
}
