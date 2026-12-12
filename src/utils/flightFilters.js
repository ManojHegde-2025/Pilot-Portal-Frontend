export const FLIGHT_STATUS_OPTIONS = [
  {
    key: 'safe',
    value: 'Safe flight \u2705',
    label: 'Safe Flights \u2705',
    tone: 'safe',
  },
  {
    key: 'reparable',
    value: 'Flight with damage(reparable) \u274E',
    label: 'Flight With Damage (Repairable) \u274E',
    tone: 'info',
  },
  {
    key: 'propBroke',
    value: 'Safe landing but Prop broke \u2714\uFE0F',
    label: 'Safe Landing but Prop Broke \u2714\uFE0F',
    tone: 'warn',
  },
  {
    key: 'fuselage',
    value: 'fuselage or wing with prop broke \uD83D\uDEAB',
    label: 'Fuselage/Wing With Prop Broke \uD83D\uDEAB',
    tone: 'orange',
  },
  {
    key: 'avionics',
    value: 'avionics damage \u203C\uFE0F',
    label: 'Avionics Damage \u203C\uFE0F',
    tone: 'orange',
  },
  {
    key: 'crash',
    value: 'Crash \u274C',
    label: 'Crashes \u274C',
    tone: 'danger',
  },
];

export const STATUS_TONE_BY_VALUE = FLIGHT_STATUS_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.tone;
  return acc;
}, {});

export const EMPTY_FILTERS = {
  status: '',
  fromDate: '',
  toDate: '',
  takeoffMin: '',
  takeoffMax: '',
  landingMin: '',
  landingMax: '',
};

const FILTER_KEYS = Object.keys(EMPTY_FILTERS);
const STRICT_NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

export function parseFiltersFromSearchParams(searchParams) {
  const next = { ...EMPTY_FILTERS };
  FILTER_KEYS.forEach((key) => {
    const val = searchParams.get(key);
    next[key] = val ? val.trim() : '';
  });
  return next;
}

export function buildSearchParamsFromFilters(filters) {
  const params = new URLSearchParams();
  FILTER_KEYS.forEach((key) => {
    const val = filters[key] !== undefined && filters[key] !== null ? String(filters[key]).trim() : '';
    if (val !== '') {
      params.set(key, val);
    }
  });
  return params;
}

export function buildApiQueryString(filters) {
  const params = buildSearchParamsFromFilters(filters);
  if (filters.fromDate || filters.toDate) {
    params.set('tzOffset', String(new Date().getTimezoneOffset()));
  }
  return params.toString();
}

export function countActiveFilters(filters) {
  return FILTER_KEYS.reduce((count, key) => {
    return filters[key] && String(filters[key]).trim() !== '' ? count + 1 : count;
  }, 0);
}

export function validateHistoryFilters(draft) {
  const errors = {};

  if (draft.fromDate && draft.toDate && draft.fromDate > draft.toDate) {
    errors.dateRange = 'From Date cannot be later than To Date.';
  }

  const checkVoltageField = (val, key, label) => {
    if (!val || String(val).trim() === '') return null;
    const trimmed = String(val).trim();
    if (!STRICT_NUMBER_RE.test(trimmed)) {
      errors[key] = `${label} must be a valid number.`;
      return null;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) {
      errors[key] = `${label} must be 0 or greater.`;
      return null;
    }
    return num;
  };

  const toMin = checkVoltageField(draft.takeoffMin, 'takeoffMin', 'Take-off min voltage');
  const toMax = checkVoltageField(draft.takeoffMax, 'takeoffMax', 'Take-off max voltage');
  if (toMin !== null && toMax !== null && toMin > toMax) {
    errors.takeoffRange = 'Take-off minimum voltage cannot exceed maximum voltage.';
  }

  const lndMin = checkVoltageField(draft.landingMin, 'landingMin', 'Landing min voltage');
  const lndMax = checkVoltageField(draft.landingMax, 'landingMax', 'Landing max voltage');
  if (lndMin !== null && lndMax !== null && lndMin > lndMax) {
    errors.landingRange = 'Landing minimum voltage cannot exceed maximum voltage.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
