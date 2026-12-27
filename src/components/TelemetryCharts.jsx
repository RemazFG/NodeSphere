function SparkLineChart({
    title,
    unit,
    series,
    timestamps,
    height = 190,
}) {
    const width = 640;
    const padLeft = 42;
    const padRight = 16;
    const padTop = 16;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const allValues = series.flatMap((s) => s.data.map((v) => Number(v) || 0));
    const minVal = allValues.length ? Math.min(0, ...allValues) : 0;
    const maxVal = allValues.length ? Math.max(100, ...allValues) : 100;
    const span = maxVal - minVal || 1;

    const toX = (idx, total) => {
        if (total <= 1) return padLeft + plotW / 2;
        return padLeft + (idx / (total - 1)) * plotW;
    };

    const toY = (val) => {
        const num = Number(val) || 0;
        return padTop + plotH - ((num - minVal) / span) * plotH;
    };

    return (
        <div className="app-card" style={{ padding: '1rem 1.25rem' }}>
        <div
            style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
            marginBottom: '0.75rem',
            }}
        >
            <strong>
            {title} <span style={{ color: '#94a3b8', fontWeight: 400 }}>({unit})</span>
            </strong>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
            {series.map((s) => {
                const latest = s.data.length ? Number(s.data[s.data.length - 1]).toFixed(1) : '--';
                return (
                <span key={s.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span
                    style={{
                        width: 10,
                        height: 10,
                        borderRadius: '999px',
                        background: s.color,
                        display: 'inline-block',
                    }}
                    />
                    {s.label}: <strong>{latest}{unit}</strong>
                </span>
                );
            })}
            </div>
        </div>

        <svg
            viewBox={`0 0 ${width} ${height}`}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={title}
        >
            {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const tickVal = (minVal + span * ratio).toFixed(0);
            return (
                <g key={ratio}>
                <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="rgba(148, 163, 184, 0.2)"
                    strokeDasharray="4 4"
                />
                <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#94a3b8">
                    {tickVal}
                </text>
                </g>
            );
            })}

            {series.map((s) => {
            if (!s.data.length) return null;
            const points = s.data
                .map((val, idx) => `${toX(idx, s.data.length)},${toY(val)}`)
                .join(' ');
            return (
                <polyline
                key={s.label}
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={points}
                />
            );
            })}

            {timestamps.length > 0 && (
            <>
                <text x={padLeft} y={height - 6} fontSize="11" fill="#94a3b8">
                {timestamps[0]}
                </text>
                <text x={width - padRight} y={height - 6} textAnchor="end" fontSize="11" fill="#94a3b8">
                {timestamps[timestamps.length - 1]}
                </text>
            </>
            )}
        </svg>
        </div>
    );
    }

    export default function TelemetryCharts({ logs = [] }) {
    const timestamps = logs.map((row) => {
        const d = new Date(row.recorded_at);
        return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString();
    });

    const cpuData = logs.map((row) => Number(row.cpu_usage) || 0);
    const tempData = logs.map((row) => Number(row.temperature) || 0);
    const signalData = logs.map((row) => Number(row.signal_strength) || 0);

    if (!logs.length) {
        return (
        <div className="app-card" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
            No telemetry samples yet. Run <code>node simulator/iot_simulator.js</code> to stream data.
        </div>
        );
    }

    return (
        <div style={{ display: 'grid', gap: '1rem' }}>
        <SparkLineChart
            title="CPU & Temperature"
            unit="%"
            timestamps={timestamps}
            series={[
            { label: 'CPU', data: cpuData, color: '#38bdf8' },
            { label: 'Temp (°C)', data: tempData, color: '#f59e0b' },
            ]}
        />
        <SparkLineChart
            title="Signal Strength"
            unit="%"
            timestamps={timestamps}
            series={[{ label: 'RSSI / Signal', data: signalData, color: '#22c55e' }]}
        />
        </div>
    );
}