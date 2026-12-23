import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type PrintedTicket = Schemas['PrintedTicketDto'];
/** The document itself, as print bridges and this till lay it out. */
export type Ticket = Omit<PrintedTicket, 'queued'>;
export type KotTicket = Schemas['KotDto'];

type KotLine = KotTicket['items'][number];

export type PrintableKotLine = Pick<KotLine, 'name' | 'nameNe' | 'quantity' | 'note' | 'addons'> & {
  status?: KotLine['status'];
  combo?: string | null;
};

/** What a kitchen ticket needs; an offline one has no numbers until it reaches the server. */
export interface PrintableKot {
  number: number | null;
  orderNumber: number | null;
  orderType: KotTicket['orderType'];
  tables: string[];
  partner?: string | null;
  orderNote?: string | null;
  createdAt: string;
  items: PrintableKotLine[];
}
