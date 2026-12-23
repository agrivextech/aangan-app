import { create } from 'zustand';
import { sendToPrinter } from './send-to-printer';

interface PrintTrouble {
  /** Asked to print on a phone with no printer set up. */
  isMissing: boolean;
  /** Documents the printer did not take, oldest first. */
  unprinted: Uint8Array[];
}

const NONE: PrintTrouble = { isMissing: false, unprinted: [] };

export const usePrintTrouble = create<PrintTrouble>()(() => NONE);

export const sayNoPrinter = () => usePrintTrouble.setState({ isMissing: true });
export const clearPrintTrouble = () => usePrintTrouble.setState(NONE);

/** Prints in the background; what fails is kept so nobody has to find the bill again. */
export async function printOrKeep(data: Uint8Array): Promise<void> {
  try {
    await sendToPrinter(data);
  } catch {
    usePrintTrouble.setState(({ unprinted }) => ({ unprinted: [...unprinted, data] }));
  }
}

export async function printAgain(): Promise<void> {
  const { unprinted } = usePrintTrouble.getState();
  clearPrintTrouble();
  for (const data of unprinted) await printOrKeep(data);
}
