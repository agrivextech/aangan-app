import { Send } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import type { Order } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useFireCourse } from '../../api/use-fire-course';
import { heldCourses } from '../../lib/held-courses';

/** One button per course the kitchen is still waiting on, next one first. */
export function HeldCourses({ order }: { order: Order }) {
  const t = useTranslations('order.course');
  const fire = useFireCourse(order.id);
  const { run } = useMutationFeedback();
  const send = (course: number) => run(fire.mutateAsync(course), t('sent', { course }));
  return heldCourses(order.items).map(({ course, count }) => (
    <Button
      key={course}
      variant="secondary"
      icon={Send}
      label={t('send', { course, count })}
      isLoading={fire.isPending && fire.variables === course}
      isDisabled={fire.isPending}
      onPress={() => void send(course)}
    />
  ));
}
