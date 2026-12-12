import React from 'react';
import { STATUS_TONE_BY_VALUE } from '../utils/flightFilters';

const StatusBadge = ({ status }) => {
  const tone = STATUS_TONE_BY_VALUE[status] || 'blue';

  return (
    <span className={`status-badge tone-${tone}`} title={status}>
      <span className="status-badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

export default StatusBadge;
