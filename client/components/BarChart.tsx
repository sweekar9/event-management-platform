interface Bar {
  label: string;
  value: number;
}

// A small, dependency-free SVG bar chart. Kept deliberately simple so the repo
// pulls in no charting library.
export function BarChart({ data, unit = "" }: { data: Bar[]; unit?: string }) {
  if (data.length === 0) {
    return <p className="text-sm text-muted">No data yet.</p>;
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const barHeight = 28;
  const gap = 12;
  const width = 520;
  const labelWidth = 130;
  const chartWidth = width - labelWidth - 60;
  const height = data.length * (barHeight + gap);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      role="img"
      aria-label="Bar chart"
    >
      {data.map((d, i) => {
        const y = i * (barHeight + gap);
        const w = Math.max(2, (d.value / max) * chartWidth);
        return (
          <g key={d.label + i}>
            <text
              x={0}
              y={y + barHeight / 2}
              dominantBaseline="middle"
              className="fill-[var(--color-ink)]"
              style={{ fontSize: 13 }}
            >
              {truncate(d.label, 16)}
            </text>
            <rect
              x={labelWidth}
              y={y}
              width={w}
              height={barHeight}
              rx={6}
              className="fill-[var(--color-primary)]"
            />
            <text
              x={labelWidth + w + 8}
              y={y + barHeight / 2}
              dominantBaseline="middle"
              className="fill-[var(--color-muted)]"
              style={{ fontSize: 12 }}
            >
              {d.value.toLocaleString()}
              {unit}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
