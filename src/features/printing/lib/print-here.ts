import { invoiceBytes } from '../escpos/invoice';
import { kotBytes } from '../escpos/kot';
import type { KotTicket, PrintableKot, PrintedTicket } from '../types';
import { printOrKeep, sayNoPrinter } from './print-trouble';
import { hasPrinter, usePrinterSettings } from './printer-settings';

/** A bill or credit note goes to this phone's printer unless a print bridge already took it. */
export function printTicketHere(ticket: PrintedTicket): void {
  const settings = usePrinterSettings.getState();
  if (ticket.queued) return;
  if (!hasPrinter(settings) || !settings.bills) return sayNoPrinter();
  void printOrKeep(invoiceBytes(ticket, settings.paper));
}

export function printKotsHere(kots: KotTicket[]): void {
  const settings = usePrinterSettings.getState();
  if (!hasPrinter(settings) || !settings.kitchen) return;
  for (const kot of kots) void printOrKeep(kotBytes(kot, settings.paper));
}

/** Offline the kitchen hears nothing from the server, so the slip prints here if anything can. */
export async function printOfflineKot(kot: PrintableKot): Promise<void> {
  const settings = usePrinterSettings.getState();
  if (hasPrinter(settings)) await printOrKeep(kotBytes(kot, settings.paper));
}
