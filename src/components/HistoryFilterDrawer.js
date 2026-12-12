import React, { useState, useEffect } from 'react';
import {
  EMPTY_FILTERS,
  FLIGHT_STATUS_OPTIONS,
  validateHistoryFilters,
} from '../utils/flightFilters';
import { CloseIcon } from './Icons';

const HistoryFilterDrawer = ({ isOpen, onClose, appliedFilters, onApply, onReset }) => {
  const [draft, setDraft] = useState(appliedFilters);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setDraft(appliedFilters);
      setErrors({});
    }
  }, [isOpen, appliedFilters]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleFieldChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (Object.keys(errors).length > 0) {
      setErrors({});
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateHistoryFilters(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    onApply(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft(EMPTY_FILTERS);
    setErrors({});
    onReset();
    onClose();
  };

  return (
    <>
      <div
        className={`filter-drawer-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`filter-drawer ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Flight History Filters"
        aria-hidden={!isOpen}
      >
        <div className="filter-drawer-header">
          <div>
            <h3>Filter Flight Logs</h3>
            <p>All selected filters combine using AND logic.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
            aria-label="Close filters drawer"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <form className="filter-drawer-form" onSubmit={handleSubmit} noValidate>
          <div className="filter-drawer-body">
            {/* Outcome Filter */}
            <section className="filter-section">
              <h4 className="filter-section-title">Flight Outcome</h4>
              <div className="form-group">
                <label htmlFor="filter-status">Outcome Status</label>
                <select
                  id="filter-status"
                  className="form-select"
                  value={draft.status}
                  tabIndex={isOpen ? 0 : -1}
                  onChange={(e) => handleFieldChange('status', e.target.value)}
                >
                  <option value="">All Flight Outcomes</option>
                  {FLIGHT_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* A. Date Range */}
            <section className="filter-section">
              <h4 className="filter-section-title">Date Range</h4>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="filter-from-date">From Date</label>
                  <input
                    id="filter-from-date"
                    type="date"
                    className="form-input"
                    value={draft.fromDate}
                    max={draft.toDate || undefined}
                    tabIndex={isOpen ? 0 : -1}
                    onChange={(e) => handleFieldChange('fromDate', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="filter-to-date">To Date</label>
                  <input
                    id="filter-to-date"
                    type="date"
                    className="form-input"
                    value={draft.toDate}
                    min={draft.fromDate || undefined}
                    tabIndex={isOpen ? 0 : -1}
                    onChange={(e) => handleFieldChange('toDate', e.target.value)}
                  />
                </div>
              </div>
              {errors.dateRange && (
                <div className="filter-field-error" role="alert">
                  {errors.dateRange}
                </div>
              )}
            </section>

            {/* B. Take-off Voltage Range */}
            <section className="filter-section">
              <h4 className="filter-section-title">Take-Off Voltage Range (V)</h4>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="filter-takeoff-min">Minimum (V)</label>
                  <input
                    id="filter-takeoff-min"
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="e.g. 21"
                    value={draft.takeoffMin}
                    tabIndex={isOpen ? 0 : -1}
                    onChange={(e) => handleFieldChange('takeoffMin', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="filter-takeoff-max">Maximum (V)</label>
                  <input
                    id="filter-takeoff-max"
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="e.g. 25.2"
                    value={draft.takeoffMax}
                    tabIndex={isOpen ? 0 : -1}
                    onChange={(e) => handleFieldChange('takeoffMax', e.target.value)}
                  />
                </div>
              </div>
              {(errors.takeoffMin || errors.takeoffMax || errors.takeoffRange) && (
                <div className="filter-field-error" role="alert">
                  {errors.takeoffMin || errors.takeoffMax || errors.takeoffRange}
                </div>
              )}
            </section>

            {/* C. Landing Voltage Range */}
            <section className="filter-section">
              <h4 className="filter-section-title">Landing Voltage Range (V)</h4>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="filter-landing-min">Minimum (V)</label>
                  <input
                    id="filter-landing-min"
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="e.g. 18"
                    value={draft.landingMin}
                    tabIndex={isOpen ? 0 : -1}
                    onChange={(e) => handleFieldChange('landingMin', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="filter-landing-max">Maximum (V)</label>
                  <input
                    id="filter-landing-max"
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="e.g. 23"
                    value={draft.landingMax}
                    tabIndex={isOpen ? 0 : -1}
                    onChange={(e) => handleFieldChange('landingMax', e.target.value)}
                  />
                </div>
              </div>
              {(errors.landingMin || errors.landingMax || errors.landingRange) && (
                <div className="filter-field-error" role="alert">
                  {errors.landingMin || errors.landingMax || errors.landingRange}
                </div>
              )}
            </section>
          </div>

          {/* D. Actions */}
          <div className="filter-drawer-footer">
            <button
              type="button"
              className="btn-pill-ghost"
              onClick={handleReset}
              tabIndex={isOpen ? 0 : -1}
            >
              Reset Filters
            </button>
            <button
              type="submit"
              className="btn-pill-primary"
              tabIndex={isOpen ? 0 : -1}
            >
              Apply Filters
            </button>
          </div>
        </form>
      </aside>
    </>
  );
};

export default HistoryFilterDrawer;
