function now(): string {
  return new Date().toISOString();
}

export function info(message: string, data?: unknown): void {
  if (data !== undefined) {
    console.log(`[${now()}] INFO: ${message}`, data);
    return;
  }
  console.log(`[${now()}] INFO: ${message}`);
}

export function warn(message: string, data?: unknown): void {
  if (data !== undefined) {
    console.warn(`[${now()}] WARN: ${message}`, data);
    return;
  }
  console.warn(`[${now()}] WARN: ${message}`);
}

export function error(message: string, data?: unknown): void {
  if (data !== undefined) {
    console.error(`[${now()}] ERROR: ${message}`, data);
    return;
  }
  console.error(`[${now()}] ERROR: ${message}`);
}
