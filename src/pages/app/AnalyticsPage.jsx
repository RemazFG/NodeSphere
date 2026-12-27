// src/pages/app/AnalyticsPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchDevices } from '../../services/devicesApi';
import { fetchTelemetryLogs } from '../../services/telemetryApi';
import TelemetryCharts from '../../components/TelemetryCharts';
import './AppPages.css';

const SAMPLE_WINDOWS = [
    { label: '30 pts', limit: 30 },
    { label: '60 pts', limit: 60 },
    { label: '120 pts', limit: 120 },
];

    const PROTOCOL_COLORS = ['#6366f1', '#0ea5e9', '#22c55e', '#f59e0b', '#ec4899'];

    function formatDataSize(totalKb) {
    if (totalKb >= 1024) return `${(totalKb / 1024).toFixed(2)} MB`;
    return `${totalKb.toFixed(1)} KB`;
    }

    export default function AnalyticsPage() {
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState('all');
    const [sampleLimit, setSampleLimit] = useState(30);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Load devices for the filter dropdown
    useEffect(() => {
        fetchDevices()
        .then(setDevices)
        .catch(() => {});
    }, []);

    const loadTelemetry = useCallback(
        async (isBackgroundPoll = false) => {
        try {
            if (!isBackgroundPoll) setLoading(true);
            const rows = await fetchTelemetryLogs({
            deviceId: selectedDevice,
            limit: sampleLimit,
            });
            setLogs(rows);
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to load telemetry analytics');
        } finally {
            if (!isBackgroundPoll) setLoading(false);
        }
        },
        [selectedDevice, sampleLimit]
    );

    useEffect(() => {
        loadTelemetry(false);
        const intervalId = setInterval(() => loadTelemetry(true), 5000);
        return () => clearInterval(intervalId);
    }, [loadTelemetry]);

    // Compute KPIs, volume bars, and protocol shares from live MySQL rows
    const stats = useMemo(() => {
        const count = logs.length;
        if (!count) {
        return {
            payloads: '0',
            avgCpu: '0%',
            avgSignal: '0%',
            bandwidth: '0 KB',
            bars: [],
            protocols: [],
        };
        }

        const totalCpu = logs.reduce((sum, r) => sum + (Number(r.cpu_usage) || 0), 0);
        const totalSignal = logs.reduce((sum, r) => sum + (Number(r.signal_strength) || 0), 0);
        const totalKb = logs.reduce((sum, r) => sum + (Number(r.payload_size_kb) || 0), 0);

        // Group logs into up to 7 sequential buckets for the bar chart
        const bucketCount = Math.min(7, count);
        const bucketSize = Math.ceil(count / bucketCount);
        const rawBuckets = [];

        for (let i = 0; i < count; i += bucketSize) {
        const slice = logs.slice(i, i + bucketSize);
        const kbSum = slice.reduce((sum, r) => sum + (Number(r.payload_size_kb) || 0), 0);
        const lastTime = new Date(slice[slice.length - 1].recorded_at);
        const label = Number.isNaN(lastTime.getTime())
            ? `#${rawBuckets.length + 1}`
            : lastTime.toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });

        rawBuckets.push({ label, kb: kbSum });
        }

        const maxKb = Math.max(...rawBuckets.map((b) => b.kb), 0.1);
        const bars = rawBuckets.map((b) => {
        const pct = Math.max(12, Math.round((b.kb / maxKb) * 100));
        return {
            label: b.label,
            value: pct,
            kb: b.kb.toFixed(1),
            peak: b.kb === maxKb && maxKb > 0,
        };
        });

        // Protocol distribution
        const protocolCounts = logs.reduce((acc, r) => {
        const key = r.protocol || 'Unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
        }, {});

        const protocols = Object.entries(protocolCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([name, num], idx) => ({
            name,
            percent: Math.round((num / count) * 100),
            color: PROTOCOL_COLORS[idx % PROTOCOL_COLORS.length],
        }));

        return {
        payloads: count.toLocaleString(),
        avgCpu: `${(totalCpu / count).toFixed(1)}%`,
        avgSignal: `${Math.round(totalSignal / count)}%`,
        bandwidth: formatDataSize(totalKb),
        bars,
        protocols,
        };
    }, [logs]);

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>Telemetry Analytics</h3>
            <p>Live payload throughput, device health, and protocol distribution from MySQL.</p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
                className="search-input"
                style={{ width: 'auto', minWidth: '180px' }}
                value={selectedDevice}
                onChange={(e) => setSelectedDevice(e.target.value)}
                aria-label="Filter telemetry by device"
            >
                <option value="all">All Devices</option>
                {devices.map((d) => (
                <option key={d.id} value={d.id}>
                    {d.name} ({d.device_code})
                </option>
                ))}
            </select>

            <div className="filter-pills">
                {SAMPLE_WINDOWS.map((win) => (
                <button
                    key={win.limit}
                    type="button"
                    className={`filter-pill ${sampleLimit === win.limit ? 'active' : ''}`}
                    onClick={() => setSampleLimit(win.limit)}
                >
                    Last {win.label}
                </button>
                ))}
            </div>
            </div>
        </div>

        {error && (
            <div
            style={{
                background: '#fef2f2',
                color: '#b91c1c',
                border: '1px solid #fecaca',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
            }}
            >
            {error}
            </div>
        )}

        {/* KPI Row */}
        <div className="mini-stats-row">
            <div className="mini-stat-card">
            <span>Payloads Processed</span>
            <strong>{stats.payloads}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Avg CPU Usage</span>
            <strong>{stats.avgCpu}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Avg Signal</span>
            <strong style={{ color: '#16a34a' }}>{stats.avgSignal}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Data Ingested</span>
            <strong>{stats.bandwidth}</strong>
            </div>
        </div>

        {/* Live Telemetry Line Charts */}
        <div style={{ marginBottom: '1.25rem' }}>
            {loading ? (
            <div className="app-card" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                Loading live telemetry...
            </div>
            ) : (
            <TelemetryCharts logs={logs} />
            )}
        </div>

        {/* Bottom Analytics Grid */}
        <div className="two-col-grid">
            <div className="app-card">
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>
                Payload Ingestion Volume (Last {sampleLimit} pts)
            </h4>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                Normalized KB ingested across recent telemetry intervals
            </p>
            <div className="analytics-bar-chart">
                {stats.bars.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 'auto' }}>
                    Waiting for simulator data...
                </p>
                ) : (
                stats.bars.map((bar, idx) => (
                    <div className="analytics-bar-col" key={`${bar.label}-${idx}`}>
                    <div
                        className={`analytics-bar-fill ${bar.peak ? 'peak' : ''}`}
                        style={{ height: `${bar.value}%` }}
                        title={`${bar.kb} KB`}
                    />
                    <span>{bar.label}</span>
                    </div>
                ))
                )}
            </div>
            </div>

            <div className="app-card">
            <h4 style={{ margin: '0 0 1.25rem 0', color: '#0f172a' }}>
                Traffic by Protocol
            </h4>
            <div className="progress-list">
                {stats.protocols.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>
                    No protocol traffic recorded yet.
                </p>
                ) : (
                stats.protocols.map((proto) => (
                    <div key={proto.name}>
                    <div className="progress-row-header">
                        <span>{proto.name}</span>
                        <strong>{proto.percent}%</strong>
                    </div>
                    <div className="progress-track">
                        <div
                        className="progress-fill"
                        style={{ width: `${proto.percent}%`, backgroundColor: proto.color }}
                        />
                    </div>
                    </div>
                ))
                )}
            </div>
            </div>
        </div>
        </div>
    );
}