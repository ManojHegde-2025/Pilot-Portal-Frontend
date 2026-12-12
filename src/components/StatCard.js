import React from 'react';

const StatCard = ({ label, count, tone = 'info', icon }) => {
  return (
    <article className={`stat-card-aurora tone-${tone}`}>
      <div className="stat-card-head">
        <span className="stat-icon-circle">{icon}</span>
        <span className="stat-status-dot" aria-hidden="true" />
      </div>

      <div>
        <p className="stat-number">{count}</p>
        <h3 className="stat-card-title">{label}</h3>
      </div>
    </article>
  );
};

export default StatCard;
