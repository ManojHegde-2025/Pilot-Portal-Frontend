import React from 'react';

const STATUS_META = {
  'Safe flight \u2705': { tone: 'safe', shortLabel: 'Safe Flight' },
  'Flight with damage(reparable) \u274E': { tone: 'info', shortLabel: 'Repairable Damage' },
  'Safe landing but Prop broke \u2714\uFE0F': { tone: 'warn', shortLabel: 'Prop Broke' },
  'fuselage or wing with prop broke \uD83D\uDEAB': { tone: 'danger', shortLabel: 'Airframe + Prop' },
  'avionics damage \u203C\uFE0F': { tone: 'danger', shortLabel: 'Avionics Damage' },
  'Crash \u274C': { tone: 'danger', shortLabel: 'Crash' },
};

export const getStatusTone = (status) => STATUS_META[status]?.tone || 'blue';

const StatusBadge = ({ status, compact = false }) => {
  const meta = STATUS_META[status] || { tone: 'blue', shortLabel: status || 'Unknown' };
  const label = compact ? meta.shortLabel : status;

  return (
    <span className={`status-badge tone-${meta.tone}`} title={status}>
      <span className="status-badge-dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export default StatusBadge;
