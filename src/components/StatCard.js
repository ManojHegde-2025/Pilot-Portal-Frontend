import React from 'react';

const StatCard = ({ label, count, total, tone = 'blue', icon, badgeText, supportingText }) => {
  const share = total > 0 ? Math.round((count / total) * 100) : 0;
  const chipLabel = badgeText !== undefined ? badgeText : `${share}%`;
  const footLabel = supportingText !== undefined ? supportingText : 'of logged sorties';

  return (
    <article className={`metric-card tone-${tone}`}>
      <div className="metric-card-top">
        <div className="metric-card-label-group">
          <span className="metric-card-icon">{icon}</span>
          <h3 className="metric-card-label" title={label}>
            {label}
          </h3>
        </div>
        <span className="metric-card-dot" aria-hidden="true" />
      </div>

      <div className="metric-card-value">{count}</div>

      <div className="metric-card-foot">
        <span className={`metric-chip tone-${tone}`}>{chipLabel}</span>
        <span>{footLabel}</span>
      </div>
    </article>
  );
};

export default StatCard;
