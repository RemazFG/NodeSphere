// src/pages/app/OverviewDashboard.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './OverviewDashboard.css';

const weeklyActivity = [
    { day: 'Mon', height: 40, payloads: '214K', activeNodes: 1210 },
    { day: 'Tue', height: 30, payloads: '178K', activeNodes: 1185 },
    { day: 'Wed', height: 50, payloads: '268K', activeNodes: 1230 },
    { day: 'Thu', height: 45, payloads: '245K', activeNodes: 1222 },
    { day: 'Fri', height: 48, payloads: '259K', activeNodes: 1240 },
    { day: 'Sat', height: 60, payloads: '312K', activeNodes: 1255 },
    { day: 'Sun', height: 80, payloads: '408K', activeNodes: 1260 },
    ];

    const initialAlerts = [
    { id: 1, level: 'CRIT', badgeClass: 'crit', title: 'Gateway offline', device: 'iot-gw-001', time: '2m ago' },
    { id: 2, level: 'WARN', badgeClass: 'warn', title: 'CPU > 90%', device: 'edge-018', time: '8m ago' },
    { id: 3, level: 'WARN', badgeClass: 'warn', title: 'Memory high', device: 'hub-042', time: '15m ago' },
    { id: 4, level: 'INFO', badgeClass: 'info', title: 'Firmware update', device: 'ctrl-009', time: '1h ago' },
    ];

    const initialDevices = [
    { id: 'iot-gateway-001', type: 'Gateway', location: 'Building A', status: 'Online', lastSeen: 'just now', signal: 98 },
    { id: 'sensor-hub-042', type: 'Hub', location: 'Floor 3', status: 'Online', lastSeen: '2s ago', signal: 92 },
    { id: 'edge-unit-018', type: 'Edge', location: 'Warehouse', status: 'Warning', lastSeen: '8s ago', signal: 67 },
    { id: 'field-ctrl-009', type: 'Controller', location: 'Zone B', status: 'Online', lastSeen: '12s ago', signal: 85 },
    { id: 'pump-sensor-077', type: 'Sensor', location: 'Site C', status: 'Offline', lastSeen: '2h ago', signal: 0 },
    ];

    export default function OverviewDashboard() {
    const navigate = useNavigate();

    const [selectedDay, setSelectedDay] = useState('Sun');
    const [statusFilter, setStatusFilter] = useState('All');
    const [alerts, setAlerts] = useState(initialAlerts);
    const [devices, setDevices] = useState(initialDevices);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [health, setHealth] = useState({
        apiMs: 142,
        apiPct: 24,
        queue: 1240,
        queuePct: 60,
        storage: 68,
        cpu: 34,
    });

    const activeDayData = weeklyActivity.find((d) => d.day === selectedDay) || weeklyActivity[6];

    const handleRefreshTelemetry = () => {
        setIsRefreshing(true);
        setTimeout(() => {
        const nextApi = Math.floor(110 + Math.random() * 75);
        const nextQueue = Math.floor(950 + Math.random() * 650);
        const nextCpu = Math.floor(22 + Math.random() * 48);
        const nextStorage = Math.min(95, Math.max(55, health.storage + Math.floor(Math.random() * 5) - 2));

        setHealth({
            apiMs: nextApi,
            apiPct: Math.min(95, Math.round((nextApi / 300) * 100)),
            queue: nextQueue,
            queuePct: Math.min(95, Math.round((nextQueue / 2000) * 100)),
            storage: nextStorage,
            cpu: nextCpu,
        });
        setIsRefreshing(false);
        }, 350);
    };

    const handleDismissAlert = (id) => {
        setAlerts((prev) => prev.filter((alert) => alert.id !== id));
    };

    const handlePingDevice = (deviceId) => {
        setDevices((prev) =>
        prev.map((d) =>
            d.id === deviceId
            ? {
                ...d,
                status: 'Online',
                lastSeen: 'just now',
                signal: Math.floor(86 + Math.random() * 14),
                }
            : d
        )
        );
    };

    const toggleStatusFilter = (status) => {
        setStatusFilter((prev) => (prev === status ? 'All' : status));
    };

    const filteredDevices = devices.filter(
        (d) => statusFilter === 'All' || d.status === statusFilter
    );

    const criticalCount = alerts.filter((a) => a.level === 'CRIT').length;
    const warnCount = alerts.filter((a) => a.level === 'WARN').length;

    return (
        <div className="overview-container">

        {/* Top Live Action Bar */}
        <div className="overview-toolbar">
            <div className="live-indicator">
            <span className="pulse-dot"></span>
            <span>Live telemetry stream active</span>
            </div>
            <button
            className="refresh-telemetry-btn"
            onClick={handleRefreshTelemetry}
            disabled={isRefreshing}
            >
            {isRefreshing ? 'Syncing...' : '↻ Refresh Telemetry'}
            </button>
        </div>

        {/* Top Metric Cards */}
        <div className="metrics-row">
            <div className="metric-card clickable" onClick={() => navigate('/app/devices')}>
            <div className="metric-icon">📡</div>
            <div className="metric-data">
                <h3>1,284</h3>
                <p>Total Devices</p>
                <span className="trend positive">+24 this month</span>
            </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/app/devices')}>
            <div className="metric-icon green">✓</div>
            <div className="metric-data">
                <h3>98.2%</h3>
                <p>Online Rate</p>
                <span className="trend positive">↑ 0.3% vs last week</span>
            </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/app/alerts')}>
            <div className="metric-icon red">⚠</div>
            <div className="metric-data">
                <h3>{alerts.length}</h3>
                <p>Active Alerts</p>
                <span className="trend negative">
                {criticalCount} critical · {warnCount} warnings
                </span>
            </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/app/analytics')}>
            <div className="metric-icon blue">📈</div>
            <div className="metric-data">
                <h3>2.4 TB</h3>
                <p>Data Volume</p>
                <span className="trend positive">↑ 12% this month</span>
            </div>
            </div>
        </div>

        {/* Middle Grid */}
        <div className="middle-grid">

            {/* Interactive 7-Day Activity Chart */}
            <div className="dashboard-card chart-card">
            <div className="card-header-flex">
                <h4>Device Activity — Last 7 Days</h4>
                <span className="chart-selected-stat">
                {activeDayData.day}: <strong>{activeDayData.payloads}</strong> payloads ({activeDayData.activeNodes} nodes)
                </span>
            </div>

            <div className="mock-bar-chart">
                {weeklyActivity.map((item) => (
                <button
                    key={item.day}
                    type="button"
                    className={`bar-wrapper interactive-bar ${selectedDay === item.day ? 'selected' : ''}`}
                    onClick={() => setSelectedDay(item.day)}
                >
                    <div
                    className={`bar ${selectedDay === item.day ? 'active-day' : ''}`}
                    style={{ height: `${item.height}%` }}
                    ></div>
                    <span>{item.day}</span>
                </button>
                ))}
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
                <span>98.2%<br /><small>Uptime</small></span>
                </div>
            </div>

            <ul className="status-legend">
                <li
                className={`legend-item ${statusFilter === 'Online' ? 'active-filter' : ''}`}
                onClick={() => toggleStatusFilter('Online')}
                >
                <span className="dot green"></span> Online <strong>1,260</strong>
                </li>
                <li
                className={`legend-item ${statusFilter === 'Warning' ? 'active-filter' : ''}`}
                onClick={() => toggleStatusFilter('Warning')}
                >
                <span className="dot orange"></span> Warning <strong>18</strong>
                </li>
                <li
                className={`legend-item ${statusFilter === 'Offline' ? 'active-filter' : ''}`}
                onClick={() => toggleStatusFilter('Offline')}
                >
                <span className="dot red"></span> Offline <strong>6</strong>
                </li>
            </ul>
            </div>

            {/* Interactive Recent Alerts */}
            <div className="dashboard-card alerts-card">
            <div className="card-header-flex">
                <h4>Recent Alerts</h4>
                <Link to="/app/alerts">View all →</Link>
            </div>

            {alerts.length === 0 ? (
                <div className="empty-alerts-state">
                ✓ All alerts cleared
                </div>
            ) : (
                <ul className="recent-alerts-list">
                {alerts.map((alert) => (
                    <li key={alert.id}>
                    <span className={`badge ${alert.badgeClass}`}>{alert.level}</span>
                    <div className="alert-info">
                        <strong>{alert.title}</strong>
                        <span>{alert.device} · {alert.time}</span>
                    </div>
                    <button
                        className="dismiss-alert-btn"
                        title="Acknowledge alert"
                        onClick={() => handleDismissAlert(alert.id)}
                    >
                        ✕
                    </button>
                    </li>
                ))}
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
                {filteredDevices.map((device) => (
                    <tr key={device.id}>
                    <td><strong>{device.id}</strong></td>
                    <td>{device.type}</td>
                    <td>{device.location}</td>
                    <td>
                        <span className={`dot ${device.status === 'Online' ? 'green' : device.status === 'Warning' ? 'orange' : 'red'}`}></span>
                        {device.status}
                    </td>
                    <td>{device.lastSeen}</td>
                    <td><strong>{device.signal}%</strong></td>
                    <td>
                        <button
                        className="ping-btn"
                        onClick={() => handlePingDevice(device.id)}
                        >
                        Ping
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>

            {/* Live System Health */}
            <div className="dashboard-card health-card">
            <h4>System Health</h4>
            <div className="health-bar-item">
                <div className="health-bar-labels"><span>API Response</span><strong>{health.apiMs}ms</strong></div>
                <div className="bar-bg"><div className="bar-fill green" style={{ width: `${health.apiPct}%` }}></div></div>
            </div>
            <div className="health-bar-item">
                <div className="health-bar-labels"><span>Message Queue</span><strong>{health.queue.toLocaleString()}/s</strong></div>
                <div className="bar-bg"><div className="bar-fill blue" style={{ width: `${health.queuePct}%` }}></div></div>
            </div>
            <div className="health-bar-item">
                <div className="health-bar-labels"><span>Storage Used</span><strong>{health.storage}%</strong></div>
                <div className="bar-bg"><div className="bar-fill orange" style={{ width: `${health.storage}%` }}></div></div>
            </div>
            <div className="health-bar-item">
                <div className="health-bar-labels"><span>CPU Load</span><strong>{health.cpu}%</strong></div>
                <div className="bar-bg"><div className="bar-fill green" style={{ width: `${health.cpu}%` }}></div></div>
            </div>
            </div>

        </div>
        </div>
    );
}