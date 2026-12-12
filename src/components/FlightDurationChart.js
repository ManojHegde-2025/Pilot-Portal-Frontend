import React from 'react';

const buildSmoothPath = (points) => {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    path += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return path;
};

const FlightDurationChart = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="empty-panel">
        <p>Log sorties to visualize flight duration telemetry over time.</p>
      </div>
    );
  }

  // Chronological order for up to latest 12 flights
  const series = [...logs]
    .slice(0, 12)
    .reverse()
    .map((log) => {
      const minutes = Number(((Number(log.min) || 0) + (Number(log.sec) || 0) / 60).toFixed(2));
      return {
        id: log._id,
        label: `#${log.flightNumber}`,
        minutes,
      };
    });

  const width = 640;
  const height = 210;
  const padLeft = 38;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxMin = Math.max(5, Math.ceil(Math.max(...series.map((d) => d.minutes)) * 1.15));
  const yTicks = [0, Math.round(maxMin * 0.25), Math.round(maxMin * 0.5), Math.round(maxMin * 0.75), maxMin];

  const points = series.map((d, idx) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (series.length - 1)) * plotW;
    const y = padTop + plotH - (d.minutes / maxMin) * plotH;
    return { ...d, x, y };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length === 1
      ? ''
      : `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  return (
    <div className="svg-chart-wrap">
      <svg
        className="svg-chart"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="Flight duration across recent sorties in minutes"
      >
        <defs>
          <linearGradient id="flightAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#347FFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#347FFF" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {yTicks.map((tick) => {
          const y = padTop + plotH - (tick / maxMin) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#243249"
                strokeWidth="1"
              />
              <text x={padLeft - 8} y={y + 3} textAnchor="end" className="chart-axis-text">
                {tick}m
              </text>
            </g>
          );
        })}

        {/* Area & Smooth Line */}
        {areaPath && <path d={areaPath} fill="url(#flightAreaGradient)" />}
        <path
          d={linePath}
          fill="none"
          stroke="#347FFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Points & X-axis labels */}
        {points.map((pt, idx) => {
          const showLabel =
            points.length <= 8 || idx === 0 || idx === points.length - 1 || idx % 2 === 0;
          return (
            <g key={pt.id || idx}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="3.5"
                fill="#080D18"
                stroke="#36C8E8"
                strokeWidth="2"
              >
                <title>{`Sortie ${pt.label}: ${pt.minutes} min`}</title>
              </circle>
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default FlightDurationChart;
