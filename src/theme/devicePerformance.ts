type PerformanceNavigator = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

export function constrainedDevice() {
  const device = navigator as PerformanceNavigator;
  return Boolean(
    device.connection?.saveData ||
    ['slow-2g', '2g', '3g'].includes(device.connection?.effectiveType ?? '') ||
    (device.deviceMemory !== undefined && device.deviceMemory <= 4) ||
    (device.hardwareConcurrency > 0 && device.hardwareConcurrency <= 4),
  );
}

export const OPENING_SEEN_KEY = 'chai-chapter-opening-seen-pour-v2';

export function shouldPlayOpening() {
  const connection = (navigator as PerformanceNavigator).connection;
  // The native compact clip also works on memory-constrained phones.
  if (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType ?? '')) return false;
  try {
    if (sessionStorage.getItem(OPENING_SEEN_KEY)) return false;
  } catch {
    // The intro can still play when session storage is unavailable.
  }
  return true;
}

