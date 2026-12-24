import { BellOff, CheckCheck, SlidersHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useFormatter, useNow, useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Panel } from '@/components/ui/panel';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import type { components } from '@/lib/api/schema';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { useMarkRead, useNotifications, useUnreadCount } from '../api/use-notifications';
import { noticeKindKey } from '../lib/notice-kind';
import { AlertChoices } from './alert-choices';

type Notice = components['schemas']['NotificationDto'];

export function AlertsScreen() {
  const t = useTranslations('notifications');
  const list = useNotifications(true);
  const markRead = useMarkRead();
  const unread = useUnreadCount().data ?? 0;
  const pull = usePullRefresh(list.refetch);
  return (
    <Screen
      title={t('title')}
      backTo="/"
      actions={
        <>
          <ChoicesButton />
          <IconButton
            icon={CheckCheck}
            label={t('readAll')}
            isDisabled={!unread || markRead.isPending}
            onPress={() => markRead.mutate(undefined)}
          />
        </>
      }
    >
      <QueryView query={list}>
        {(notices) => (
          <ScrollBody {...pull}>
            {notices.length ? (
              <Panel>
                {notices.map((notice) => (
                  <AlertRow key={notice.id} notice={notice} />
                ))}
              </Panel>
            ) : (
              <EmptyState icon={BellOff} title={t('empty')} />
            )}
          </ScrollBody>
        )}
      </QueryView>
    </Screen>
  );
}

function ChoicesButton() {
  const t = useTranslations('notifications.choices');
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <IconButton icon={SlidersHorizontal} label={t('title')} onPress={() => setIsOpen(true)} />
      <AlertChoices isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

const TICK_MS = 60_000;

function AlertRow({ notice }: { notice: Notice }) {
  const t = useTranslations('notifications');
  const colors = useColors();
  const format = useFormatter();
  const now = useNow({ updateInterval: TICK_MS });
  const markRead = useMarkRead();
  const isUnread = !notice.readAt;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!isUnread}
      onPress={() => markRead.mutate(notice.id)}
      style={[
        styles.row,
        { borderColor: colors.line, borderLeftColor: isUnread ? colors.marigold : 'transparent' },
      ]}
    >
      <Row justify="space-between">
        <Txt size="sm" tone="inkMuted">
          {t(`kinds.${noticeKindKey(notice.type)}` as 'kinds.other')}
        </Txt>
        <Txt size="sm" tone="inkMuted">
          {format.relativeTime(new Date(notice.createdAt), now)}
        </Txt>
      </Row>
      <Stack>
        <Txt weight={isUnread ? 'semibold' : 'regular'}>{notice.title}</Txt>
        <Txt tone="inkMuted">{notice.body}</Txt>
      </Stack>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { gap: space(0.5), borderBottomWidth: 1, borderLeftWidth: 3, padding: space(3) },
});
