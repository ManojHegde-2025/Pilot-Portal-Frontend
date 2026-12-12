import React from 'react';

const STATUS_META = {
  'Safe flight \u2705': { tone: 'safe' },
  'Flight with damage(reparable) \u274E': { tone: 'info' },
  'Safe landing but Prop broke \u2714\uFE0F': { tone: 'warn' },
  'fuselage or wing with prop broke \uD83D\uDEAB': { tone: 'orange' },
  'avionics damage \u203C\uFE0F': { tone: 'orange' },
  'Crash \u274C': { tone: 'danger' },
};

const StatusBadge = ({ status }) => {
  const tone = STATUS_META[status]?.tone || 'blue';

  return (
    <span className={`status-badge tone-${tone}`} title={status}>
      <span className="status-badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

export default StatusBadge;
