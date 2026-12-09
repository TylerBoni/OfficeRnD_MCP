import type { OfficeRnDClient } from '@officernd/sdk';

export interface MembershipFilter {
  daysUntilExpiry?: number;
  locationId?: string;
}

const DAY = 86_400_000;

function locationFilter(location?: string): Record<string, string> {
  return location ? { location } : {};
}

/** Find midnight boundaries in the requested time zone, including 23/25-hour DST days. */
export function todayWindow(timeZone = 'UTC', now = new Date()): [string, string] {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const dayAt = (ms: number) => {
    const p = Object.fromEntries(fmt.formatToParts(ms).map((v) => [v.type, v.value]));
    return p.year + p.month + p.day;
  };
  const t = now.getTime(),
    key = dayAt(t);
  const boundary = (lo: number, hi: number, after: boolean) => {
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2),
        day = dayAt(mid);
      if (after ? day > key : day >= key) hi = mid;
      else lo = mid;
    }
    return new Date(hi).toISOString();
  };
  return [boundary(t - 2 * DAY, t, false), boundary(t, t + 2 * DAY, true)];
}

export async function membershipsExpiringSoon(
  client: OfficeRnDClient,
  options: MembershipFilter = {},
): Promise<unknown[]> {
  const days = options.daysUntilExpiry ?? 30;
  if (!Number.isSafeInteger(days) || days < 0 || days > 36500)
    throw new Error('daysUntilExpiry must be an integer from 0 to 36500');
  const now = Date.now();
  const start = new Date(now).toISOString().slice(0, 10);
  const end = new Date(now + days * DAY).toISOString().slice(0, 10);
  const rows = await client.list<{ endDate?: string | null }>('/memberships', {
    calculatedStatus: 'active',
    ...locationFilter(options.locationId),
  });
  return rows.filter(
    (row) =>
      typeof row.endDate === 'string' &&
      row.endDate.slice(0, 10) >= start &&
      row.endDate.slice(0, 10) <= end,
  );
}

export async function todaysVisitors(
  client: OfficeRnDClient,
  location?: string,
  timeZone?: string,
): Promise<unknown[]> {
  const [start, end] = todayWindow(timeZone);
  const visits = await client.list<{ visitor?: string }>('/visits', {
    'start[$gte]': start,
    'start[$lt]': end,
    ...locationFilter(location),
  });
  return visits.filter((visit) => Boolean(visit.visitor));
}

export async function todaysBookings(
  client: OfficeRnDClient,
  location?: string,
  timeZone?: string,
): Promise<unknown[]> {
  const [seriesStart, seriesEnd] = todayWindow(timeZone);
  return client.list('/bookings/occurrences', {
    seriesStart,
    seriesEnd: new Date(Date.parse(seriesEnd) - 1).toISOString(),
    isCancelled: false,
    ...locationFilter(location),
  });
}

export async function unpaidInvoices(
  client: OfficeRnDClient,
  location?: string,
): Promise<unknown[]> {
  return client.list('/payments', {
    documentType: 'invoice',
    'status[$in]': 'awaiting_payment,partially_paid,failed,pending',
    ...locationFilter(location),
  });
}

export async function membersByCompany(
  client: OfficeRnDClient,
  company: string,
): Promise<unknown[]> {
  if (!company || typeof company !== 'string') throw new Error('Company ID required');
  return client.list('/members', { company });
}

export async function activeMembers(
  client: OfficeRnDClient,
  location?: string,
): Promise<unknown[]> {
  return client.list('/members', { status: 'active', ...locationFilter(location) });
}

export interface InventoryResult {
  resources: unknown[];
  resourceTypes: unknown[];
  rates: unknown[];
}

export async function getInventory(
  client: OfficeRnDClient,
  location?: string,
): Promise<InventoryResult> {
  const [resources, resourceTypes, rates] = await Promise.all([
    client.list('/resources', locationFilter(location)),
    client.list('/resource-types', {}),
    client.list('/resource-rates', {}),
  ]);
  return { resources, resourceTypes, rates };
}
