import {
  EMPTY_FILTERS,
  FLIGHT_STATUS_OPTIONS,
  parseFiltersFromSearchParams,
  buildSearchParamsFromFilters,
  buildApiQueryString,
  countActiveFilters,
  validateHistoryFilters,
} from './flightFilters';

describe('flightFilters utilities', () => {
  test('parses and serializes URL search params cleanly', () => {
    const params = new URLSearchParams(
      'status=Safe+flight+%E2%9C%85&fromDate=2026-12-01&takeoffMin=21&landingMax=23'
    );
    const parsed = parseFiltersFromSearchParams(params);
    expect(parsed).toEqual({
      status: 'Safe flight \u2705',
      fromDate: '2026-12-01',
      toDate: '',
      takeoffMin: '21',
      takeoffMax: '',
      landingMin: '',
      landingMax: '23',
    });
    expect(countActiveFilters(parsed)).toBe(4);

    const rebuilt = buildSearchParamsFromFilters(parsed);
    expect(rebuilt.get('status')).toBe('Safe flight \u2705');
    expect(rebuilt.get('fromDate')).toBe('2026-12-01');
    expect(rebuilt.get('toDate')).toBeNull();
  });

  test('buildApiQueryString appends tzOffset only when date filters are present', () => {
    const withoutDate = buildApiQueryString({ ...EMPTY_FILTERS, status: FLIGHT_STATUS_OPTIONS[0].value });
    expect(withoutDate).not.toContain('tzOffset=');

    const withDate = buildApiQueryString({ ...EMPTY_FILTERS, fromDate: '2026-12-01' });
    expect(withDate).toContain('fromDate=2026-12-01');
    expect(withDate).toContain('tzOffset=');
  });

  test('validates date and voltage ranges accurately', () => {
    expect(validateHistoryFilters(EMPTY_FILTERS).valid).toBe(true);

    const badDates = validateHistoryFilters({
      ...EMPTY_FILTERS,
      fromDate: '2026-12-12',
      toDate: '2026-12-01',
    });
    expect(badDates.valid).toBe(false);
    expect(badDates.errors.dateRange).toMatch(/From Date/);

    const badTakeoff = validateHistoryFilters({
      ...EMPTY_FILTERS,
      takeoffMin: '25',
      takeoffMax: '21',
    });
    expect(badTakeoff.valid).toBe(false);
    expect(badTakeoff.errors.takeoffRange).toMatch(/cannot exceed/);

    const badLanding = validateHistoryFilters({
      ...EMPTY_FILTERS,
      landingMin: '-1',
    });
    expect(badLanding.valid).toBe(false);
    expect(badLanding.errors.landingMin).toMatch(/0 or greater/);

    const nonNumeric = validateHistoryFilters({
      ...EMPTY_FILTERS,
      takeoffMax: 'abc',
    });
    expect(nonNumeric.valid).toBe(false);
    expect(nonNumeric.errors.takeoffMax).toMatch(/valid number/);
  });
});
