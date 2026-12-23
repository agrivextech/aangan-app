import type { KotTicket, PrintableKot, PrintedTicket } from '../types';

export function printTicketHere(_ticket: PrintedTicket): void {}
export function printKotsHere(_kots: KotTicket[]): void {}
export async function printOfflineKot(_kot: PrintableKot): Promise<void> {}
