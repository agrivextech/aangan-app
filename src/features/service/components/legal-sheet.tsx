import { useQuery } from '@tanstack/react-query';
import { QueryView } from '@/components/layout/query-view';
import { Sheet } from '@/components/ui/sheet';
import { Txt } from '@/components/ui/txt';
import { useOwnLanguage } from '@/i18n/use-own-language';
import { publicApi } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { Product } from '@/lib/product/product';

interface LegalSheetProps {
  page: Product['legalPages'][number];
  onClose: () => void;
}

/** The privacy policy and the like, read without leaving the app. */
export function LegalSheet({ page, onClose }: LegalSheetProps) {
  const own = useOwnLanguage();
  const query = useQuery({
    queryKey: ['legal', page.code],
    queryFn: async () =>
      unwrap(await publicApi.GET('/v1/legal/{code}', { params: { path: { code: page.code } } })),
  });
  return (
    <Sheet isOpen onClose={onClose} title={own(page.titleEn, page.titleNe)}>
      <QueryView query={query}>
        {({ textEn, textNe }) => <Txt selectable>{own(textEn, textNe)}</Txt>}
      </QueryView>
    </Sheet>
  );
}
