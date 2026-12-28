// src/pages/app/OverviewDashboard.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchDashboardSummary } from '../../services/dashboardApi';
import { fetchDevices } from '../../services/devicesApi';
import { fetchTelemetryLogs } from '../../services/telemetryApi';
import { resolveAlertById } from '../../services/alertsApi';
import './OverviewDashboard.css';

function formatRelativeTime(timestamp) {
    if (!timestamp) return 'Never';
    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) return String(timestamp);

    const diffSec = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 1000));
    if (diffSec < 5) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;

    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;

    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;

    return parsed.toLocaleDateString();
    }

    function formatVolume(kb) {
    const num = Number(kb) || 0;
    if (num >= 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(2)} GB`;
    if (num >= 1024) return `${(num / 1024).toFixed(2)} MB`;
    return `${num.toFixed(1)} KB`;
    }

    function mapSeverityBadge(severity = '') {
    const s = severity.toLowerCase();
    if (s === 'critical') return { level: 'CRIT', badgeClass: 'crit' };
    if (s === 'warning') return { level: 'WARN', badgeClass: 'warn' };
    return { level: 'INFO', badgeClass: 'info' };
    }

    export default function OverviewDashboard() {
    const navigate = useNavigate();

    const [summary, setSummary] = useState(null);
    const [devices, setDevices] = useState([]);
    const [telemetryLogs, setTelemetryLogs] = useState([]);
    const [apiLatencyMs, setApiLatencyMs] = useState(0);

    const [selectedBucketIndex, setSelectedBucketIndex] = useState(6);
    const [statusFilter, setStatusFilter] = useState('All');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadDashboard = useCallback(async (isManual = false) => {
        const start = performance.now();
        try {
        if (isManual) setIsRefreshing(true);

        const [summaryData, deviceRows, logRows] = await Promise.all([
            fetchDashboardSummary(),
            fetchDevices(),
            fetchTelemetryLogs({ deviceId: 'all', limit: 35 }),
        ]);

        setApiLatencyMs(Math.max(1, Math.round(performance.now() - start)));
        setSummary(summaryData);
        setDevices(deviceRows);
        setTelemetryLogs(logRows);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to sync dashboard telemetry');
        } finally {
        setLoading(false);
        if (isManual) setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard(false);
        const intervalId = setInterval(() => loadDashboard(false), 5000);
        return () => clearInterval(intervalId);
    }, [loadDashboard]);

    // Build up to 7 interactive activity bars from live telemetry_logs
    const activityBuckets = useMemo(() => {
        if (!telemetryLogs.length) return [];

        const bucketCount = Math.min(7, telemetryLogs.length);
        const bucketSize = Math.ceil(telemetryLogs.length / bucketCount);
        const buckets = [];

        for (let i = 0; i < telemetryLogs.length; i += bucketSize) {
        const slice = telemetryLogs.slice(i, i + bucketSize);
        const last = slice[slice.length - 1];
        const dt = new Date(last.recorded_at);
        const label = Number.isNaN(dt.getTime())
            ? `#${buckets.length + 1}`
            : dt.toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });

        const uniqueNodes = new Set(slice.map((r) => r.device_id)).size;
        const kbSum = slice.reduce((sum, r) => sum + (Number(r.payload_size_kb) || 0), 0);

        buckets.push({
            label,
            payloads: slice.length,
            kb: kbSum,
            activeNodes: uniqueNodes,
        });
        }

        const maxKb = Math.max(...buckets.map((b) => b.kb), 0.1);
        return buckets.map((b) => ({
        ...b,
        height: Math.max(18, Math.round((b.kb / maxKb) * 100)),
        }));
    }, [telemetryLogs]);

    const activeBucket =
        activityBuckets[selectedBucketIndex] ||
        activityBuckets[activityBuckets.length - 1] ||
        null;

    const handleResolveAlert = async (id) => {
        try {
        await resolveAlertById(id);
        setSummary((prev) => {
            if (!prev) return prev;
            return {
            ...prev,
            alerts: {
                ...prev.alerts,
                open: Math.max(0, prev.alerts.open - 1),
            },
            recentAlerts: prev.recentAlerts.filter((a) => a.id !== id),
            };
        });
        } catch (err) {
        setError(err.message || 'Failed to resolve alert');
        }
    };

    const toggleStatusFilter = (status) => {
        setStatusFilter((prev) => (prev === status ? 'All' : status));
    };

    const deviceStats = summary?.devices || {
        total: devices.length,
        online: 0,
        warning: 0,
        offline: 0,
        avgSignal: 0,
    };
    const alertStats = summary?.alerts || { total: 0, open: 0, critical: 0 };
    const telemetryStats = summary?.telemetry || {
        totalPayloads: 0,
        avgCpu: 0,
        avgTemperature: 0,
        totalKbIngested: 0,
    };
    const automationStats = summary?.automation || { totalRules: 0, activeRules: 0 };

    const onlineRate = deviceStats.total
        ? ((deviceStats.online / deviceStats.total) * 100).toFixed(1)
        : '0.0';

    const recentAlerts = (summary?.recentAlerts || []).filter(
        (a) => a.status !== 'Resolved'
    );
    const warnCount = Math.max(0, alertStats.open - alertStats.critical);

    const filteredDevices = devices
        .filter((d) => statusFilter === 'All' || d.status === statusFilter)
        .slice(0, 8);

    // Live system health percentages
    const apiPct = Math.min(100, Math.round((apiLatencyMs / 300) * 100));
    const cpuPct = Math.min(100, Math.round(telemetryStats.avgCpu));
    const tempPct = Math.min(100, Math.round(telemetryStats.avgTemperature));
    const signalPct = Math.min(100, Math.round(deviceStats.avgSignal));

    return (
        <div className="overview-container">
        {/* Top Live Action Bar */}
        <div className="overview-toolbar">
            <div className="live-indicator">
            <span className="pulse-dot"></span>
            <span>
                {loading ? 'Connecting to MySQL...' : 'Live telemetry stream active (5s sync)'}
            </span>
            </div>
            <button
            className="refresh-telemetry-btn"
            onClick={() => loadDashboard(true)}
            disabled={isRefreshing}
            >
            {isRefreshing ? 'Syncing...' : '↻ Refresh Telemetry'}
            </button>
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

        {/* Top Metric Cards */}
        <div className="metrics-row">
            <div className="metric-card clickable" onClick={() => navigate('/app/devices')}>
            <div className="metric-icon">📡</div>
            <div className="metric-data">
                <h3>{deviceStats.total.toLocaleString()}</h3>
                <p>Total Devices</p>
                <span className="trend positive">
                {automationStats.activeRules} active rules
                </span>
            </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/app/devices')}>
            <div className="metric-icon green">✓</div>
            <div className="metric-data">
                <h3>{onlineRate}%</h3>
                <p>Online Rate</p>
                <span className="trend positive">
                {deviceStats.online} of {deviceStats.total} online
                </span>
            </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/app/alerts')}>
            <div className="metric-icon red">⚠</div>
            <div className="metric-data">
                <h3>{alertStats.open}</h3>
                <p>Active Alerts</p>
                <span className="trend negative">
                {alertStats.critical} critical · {warnCount} warnings
                </span>
            </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/app/analytics')}>
            <div className="metric-icon blue">📈</div>
            <div className="metric-data">
                <h3>{formatVolume(telemetryStats.totalKbIngested)}</h3>
                <p>Data Volume</p>
                <span className="trend positive">
                {telemetryStats.totalPayloads.toLocaleString()} payloads
                </span>
            </div>
            </div>
        </div>

        {/* Middle Grid */}
        <div className="middle-grid">
            {/* Interactive Recent Activity Chart */}
            <div className="dashboard-card chart-card">
            <div className="card-header-flex">
                <h4>Telemetry Activity — Recent Intervals</h4>
                {activeBucket && (
                <span className="chart-selected-stat">
                    {activeBucket.label}: <strong>{activeBucket.payloads}</strong> payloads ({activeBucket.activeNodes} nodes)
                </span>
                )}
            </div>

            <div className="mock-bar-chart">
                {activityBuckets.length === 0 ? (
                <p style={{ color: '#94a3b8', margin: 'auto', fontSize: '0.85rem' }}>
                    Waiting for telemetry samples...
                </p>
                ) : (
                activityBuckets.map((item, idx) => {
                    const isSelected = activeBucket?.label === item.label;
                    return (
                    <button
                        key={`${item.label}-${idx}`}
                        type="button"
                        className={`bar-wrapper interactive-bar ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedBucketIndex(idx)}
                    >
                        <div
                        className={`bar ${isSelected ? 'active-day' : ''}`}
                        style={{ height: `${item.height}%` }}
                        ></div>
                        <span>{item.label}</span>
                    </button>
                    );
                })
                )}
            </div>
            </div>

            {/* Interactive Device Status */}
            <div className="dashboard-card status-card">
            <div className="card-header-flex">
                <h4>Device Status</h4>
                {statusFilter !== 'All' && (
                <button className="clear-filter-btn" onClick={() => setStatusFilter('All')}>
                    Reset
                </button>
                )}
            </div>

            <div className="donut-chart-container">
                <div className="donut-chart">
                <span>
                    {onlineRate}%<br />
                    <small>Online</small>
                </span>
                </div>
            </div>

            <ul className="status-legend">
                <li
                className={`legend-item ${statusFilter === 'Online' ? 'active-filter' : ''}`}
                onClick={() => toggleStatusFilter('Online')}
                >
                <span className="dot green"></span> Online <strong>{deviceStats.online}</strong>
                </li>
                <li
                className={`legend-item ${statusFilter === 'Warning' ? 'active-filter' : ''}`}
                onClick={() => toggleStatusFilter('Warning')}
                >
                <span className="dot orange"></span> Warning <strong>{deviceStats.warning}</strong>
                </li>
                <li
                className={`legend-item ${statusFilter === 'Offline' ? 'active-filter' : ''}`}
                onClick={() => toggleStatusFilter('Offline')}
                >
                <span className="dot red"></span> Offline <strong>{deviceStats.offline}</strong>
                </li>
            </ul>
            </div>

            {/* Interactive Recent Alerts */}
            <div className="dashboard-card alerts-card">
            <div className="card-header-flex">
                <h4>Recent Alerts</h4>
                <Link to="/app/alerts">View all →</Link>
            </div>

            {recentAlerts.length === 0 ? (
                <div className="empty-alerts-state">✓ All alerts cleared</div>
            ) : (
                <ul className="recent-alerts-list">
                {recentAlerts.map((alert) => {
                    const { level, badgeClass } = mapSeverityBadge(alert.severity);
                    return (
                    <li key={alert.id}>
                        <span className={`badge ${badgeClass}`}>{level}</span>
                        <div className="alert-info">
                        <strong>{alert.title}</strong>
                        <span>
                            {alert.device_name || alert.device_code || `Device #${alert.device_id}`} ·{' '}
                            {formatRelativeTime(alert.created_at)}
                        </span>
                        </div>
                        <button
                        className="dismiss-alert-btn"
                        title="Resolve alert"
                        onClick={() => handleResolveAlert(alert.id)}
                        >
                        ✕
                        </button>
                    </li>
                    );
                })}
                </ul>
            )}
            </div>
        </div>

        {/* Bottom Grid */}
        <div className="bottom-grid">
            {/* Filterable Active Devices Table */}
            <div className="dashboard-card table-card">
            <div className="card-header-flex">
                <h4>
                Active Devices {statusFilter !== 'All' && <span className="filter-tag">({statusFilter})</span>}
                </h4>
                <div className="overview-table-controls">
                {['All', 'Online', 'Warning', 'Offline'].map((st) => (
                    <button
                    key={st}
                    className={`mini-pill ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                    >
                    {st}
                    </button>
                ))}
                </div>
            </div>

            <table className="devices-table">
                <thead>
                <tr>
                    <th>Device Name</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Last Seen</th>
                    <th>Signal</th>
                    <th>Action</th>
                </tr>
                </thead>
                <tbody>
                {filteredDevices.length === 0 ? (
                    <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: '#94a3b8', padding: '1.5rem' }}>
                        No devices match this status filter.
                    </td>
                    </tr>
                ) : (
                    filteredDevices.map((device) => (
                    <tr key={device.id}>
                        <td>
                        <strong>{device.name}</strong>
                        </td>
                        <td>{device.type}</td>
                        <td>{device.location}</td>
                        <td>
                        <span
                            className={`dot ${
                            device.status === 'Online'
                                ? 'green'
                                : device.status === 'Warning'
                                ? 'orange'
                                : 'red'
                            }`}
                        ></span>
                        {device.status}
                        </td>
                        <td>{formatRelativeTime(device.last_seen)}</td>
                        <td>
                        <strong>{device.signal_strength ?? 0}%</strong>
                        </td>
                        <td>
                        <button
                            className="ping-btn"
                            onClick={() => navigate('/app/devices')}
                        >
                            Inspect
                        </button>
                        </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>

            {/* Live System Health */}
            <div className="dashboard-card health-card">
            <h4>System Health</h4>
            <div className="health-bar-item">
                <div className="health-bar-labels">
                <span>API Response</span>
                <strong>{apiLatencyMs}ms</strong>
                </div>
                <div className="bar-bg">
                <div className="bar-fill green" style={{ width: `${apiPct}%` }}></div>
                </div>
            </div>
            <div className="health-bar-item">
                <div className="health-bar-labels">
                <span>Avg Signal Strength</span>
                <strong>{signalPct}%</strong>
                </div>
                <div className="bar-bg">
                <div className="bar-fill blue" style={{ width: `${signalPct}%` }}></div>
                </div>
            </div>
            <div className="health-bar-item">
                <div className="health-bar-labels">
                <span>Avg Temperature</span>
                <strong>{telemetryStats.avgTemperature}°C</strong>
                </div>
                <div className="bar-bg">
                <div className="bar-fill orange" style={{ width: `${tempPct}%` }}></div>
                </div>
            </div>
            <div className="health-bar-item">
                <div className="health-bar-labels">
                <span>Avg CPU Load</span>
                <strong>{cpuPct}%</strong>
                </div>
                <div className="bar-bg">
                <div className="bar-fill green" style={{ width: `${cpuPct}%` }}></div>
                </div>
            </div>
            </div>
            
        </div>
        </div>
    );
}