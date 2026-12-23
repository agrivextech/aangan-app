import { Check, Timer } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { MenuSheet } from '@/components/ui/menu-sheet';
import { FIRST_COURSE } from '@/features/orders';

const COURSES = [FIRST_COURSE, 2, 3, 4];

export interface CoursePickProps {
  course: number;
  onChange: (course: number) => void;
}

/** The first course cooks as soon as it is sent; later ones wait until the table is ready. */
export function CoursePick({ course, onChange }: CoursePickProps) {
  const t = useTranslations('order.course');
  const ta = useTranslations('app');
  const [isOpen, setIsOpen] = useState(false);
  const label = (n: number) => (n === FIRST_COURSE ? t('now') : t('hold', { course: n }));
  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        icon={Timer}
        label={label(course)}
        onPress={() => setIsOpen(true)}
      />
      <MenuSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={ta('course')}
        actions={COURSES.map((n) => ({
          key: String(n),
          label: label(n),
          icon: n === course ? Check : undefined,
          onPress: () => onChange(n),
        }))}
      />
    </>
  );
}
