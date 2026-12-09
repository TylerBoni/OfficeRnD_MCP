import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OfficeRnDClient } from '@officernd/sdk';
import {
  todayWindow,
  todaysBookings,
  todaysVisitors,
  membershipsExpiringSoon,
  unpaidInvoices,
  membersByCompany,
  activeMembers,
  getInventory,
} from './helpers.js';

describe('v2 business queries', () => {
  afterEach(() => vi.useRealTimers());
  it('computes the whole local day through both DST changes', () => {
    expect(todayWindow('America/Los_Angeles', new Date('2026-03-08T10:00:00Z'))).toEqual([
      '2026-03-08T08:00:00.000Z',
      '2026-03-09T07:00:00.000Z',
    ]);
    expect(todayWindow('America/Los_Angeles', new Date('2026-11-01T09:00:00Z'))).toEqual([
      '2026-11-01T07:00:00.000Z',
      '2026-11-02T08:00:00.000Z',
    ]);
  });
  it('expands recurring occurrences and queries time-filterable visits', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-25T01:00:00Z'));
    const list = vi
      .fn()
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ visitor: 'v' }, { member: 'm' }]);
    const client = { list } as unknown as OfficeRnDClient;
    await todaysBookings(client, 'loc', 'America/Los_Angeles');
    expect(list).toHaveBeenCalledWith('/bookings/occurrences', {
      location: 'loc',
      isCancelled: false,
      seriesStart: '2026-12-24T08:00:00.000Z',
      seriesEnd: '2026-12-25T07:59:59.999Z',
    });
    expect(await todaysVisitors(client, 'loc', 'America/Los_Angeles')).toEqual([{ visitor: 'v' }]);
    expect(list).toHaveBeenCalledWith('/visits', {
      location: 'loc',
      'start[$gte]': '2026-12-24T08:00:00.000Z',
      'start[$lt]': '2026-12-25T08:00:00.000Z',
    });
  });
  it('applies expiry locally to active memberships in the location', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-25T12:00:00Z'));
    const row = { endDate: '2026-12-26T00:00:00.000Z' };
    const list = vi
      .fn()
      .mockResolvedValue([{}, row, { endDate: '2026-12-24' }, { endDate: '2026-12-27' }]);
    expect(
      await membershipsExpiringSoon({ list } as unknown as OfficeRnDClient, {
        locationId: 'loc',
        daysUntilExpiry: 1,
      }),
    ).toEqual([row]);
    expect(list).toHaveBeenCalledWith('/memberships', {
      location: 'loc',
      calculatedStatus: 'active',
    });
  });
  it('uses the documented filters and scopes location filtering to resources', async () => {
    const list = vi.fn().mockResolvedValue([]),
      c = { list } as unknown as OfficeRnDClient;
    await unpaidInvoices(c, 'a');
    await activeMembers(c, 'a');
    await membersByCompany(c, 'x');
    await getInventory(c, 'a');
    expect(list.mock.calls).toEqual([
      [
        '/payments',
        {
          documentType: 'invoice',
          location: 'a',
          'status[$in]': 'awaiting_payment,partially_paid,failed,pending',
        },
      ],
      ['/members', { status: 'active', location: 'a' }],
      ['/members', { company: 'x' }],
      ['/resources', { location: 'a' }],
      ['/resource-types', {}],
      ['/resource-rates', {}],
    ]);
  });
});
