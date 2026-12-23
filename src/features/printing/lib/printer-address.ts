const DEFAULT_PORT = 9100;
const MAX_PORT = 65_535;
const ADDRESS = /^((?:\d{1,3}\.){3}\d{1,3})(?::(\d{1,5}))?$/;

/** "192.168.1.50" or "192.168.1.50:9100"; null while it is not an address yet. */
export function parsePrinterAddress(text: string): { host: string; port: number } | null {
  const [, host, port] = ADDRESS.exec(text.trim()) ?? [];
  if (!host || host.split('.').some((part) => Number(part) > 255)) return null;
  const number = port ? Number(port) : DEFAULT_PORT;
  return number > 0 && number <= MAX_PORT ? { host, port: number } : null;
}
