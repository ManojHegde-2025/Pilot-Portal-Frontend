import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './Icons';

const StatCard = ({ label, count, tone = 'info', icon, to }) => {
  const content = (
    <>
      <div className="stat-card-head">
        <span className="stat-icon-circle">{icon}</span>
        <span className="stat-status-dot" aria-hidden="true" />
      </div>

      <div className="stat-card-bottom">
        <div>
          <p className="stat-number">{count}</p>
          <h3 className="stat-card-title">{label}</h3>
        </div>
        {to && (
          <span className="card-nav-hint" aria-hidden="true">
            <ArrowRightIcon size={13} />
          </span>
        )}
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className={`stat-card-aurora stat-card-clickable tone-${tone}`}
        aria-label={`View ${label} (${count}) in Flight History`}
      >
        {content}
      </Link>
    );
  }

  return <article className={`stat-card-aurora tone-${tone}`}>{content}</article>;
};

export default StatCard;
