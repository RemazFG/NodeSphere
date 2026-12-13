// src/pages/app/AlertsPage.jsx
import { useState } from 'react';
import './AppPages.css';

const initialAlerts = [
    { id: 1, severity: 'Critical', title: 'Gateway offline', device: 'iot-gateway-001', time: '2m ago', status: 'Open' },
    { id: 2, severity: 'Warning', title: 'CPU usage above 90%', device: 'edge-unit-018', time: '8m ago', status: 'Open' },
    { id: 3, severity: 'Warning', title: 'Memory buffer near limit', device: 'sensor-hub-042', time: '15m ago', status: 'Open' },
    { id: 4, severity: 'Critical', title: 'Pump pressure drop detected', device: 'pump-sensor-077', time: '42m ago', status: 'Open' },
    { id: 5, severity: 'Info', title: 'Firmware v2.4.1 applied', device: 'field-ctrl-009', time: '1h ago', status: 'Resolved' },
    ];

    export default function AlertsPage() {
    const [alerts, setAlerts] = useState(initialAlerts);
    const [filter, setFilter] = useState('All');

    const resolveAlert = (id) => {
        setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: 'Resolved' } : a)));
    };

    const resolveAll = () => {
        setAlerts(alerts.map((a) => ({ ...a, status: 'Resolved' })));
    };

    const filtered = alerts.filter((a) => filter === 'All' || a.severity === filter);
    const openCount = alerts.filter((a) => a.status === 'Open').length;

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>System Alerts</h3>
            <p>Monitor hardware incidents, threshold warnings, and firmware notifications.</p>
            </div>
            <button className="btn-app-secondary" onClick={resolveAll}>
            ✓ Mark All Resolved
            </button>
        </div>

        <div className="mini-stats-row">
            <div className="mini-stat-card">
            <span>Open Alerts</span>
            <strong style={{ color: '#dc2626' }}>{openCount}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Critical</span>
            <strong>{alerts.filter((a) => a.severity === 'Critical').length}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Warnings</span>
            <strong>{alerts.filter((a) => a.severity === 'Warning').length}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Resolved</span>
            <strong style={{ color: '#16a34a' }}>{alerts.length - openCount}</strong>
            </div>
        </div>

        <div className="app-card">
            <div className="table-toolbar">
            <div className="filter-pills">
                {['All', 'Critical', 'Warning', 'Info'].map((sev) => (
                <button
                    key={sev}
                    className={`filter-pill ${filter === sev ? 'active' : ''}`}
                    onClick={() => setFilter(sev)}
                >
                    {sev}
                </button>
                ))}
            </div>
            </div>

            <div className="app-table-container">
            <table className="app-table">
                <thead>
                <tr>
                    <th>Severity</th>
                    <th>Incident</th>
                    <th>Device</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
                </thead>
                <tbody>
                {filtered.map((alert) => (
                    <tr key={alert.id}>
                    <td>
                        <span className={`severity-badge ${alert.severity.toLowerCase()}`}>
                        {alert.severity}
                        </span>
                    </td>
                    <td><strong>{alert.title}</strong></td>
                    <td style={{ fontFamily: 'monospace' }}>{alert.device}</td>
                    <td>{alert.time}</td>
                    <td>
                        <span className={`status-pill ${alert.status === 'Resolved' ? 'online' : 'offline'}`}>
                        ● {alert.status}
                        </span>
                    </td>
                    <td>
                        {alert.status === 'Open' ? (
                        <button
                            className="table-action-btn"
                            onClick={() => resolveAlert(alert.id)}
                        >
                            Resolve
                        </button>
                        ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Done</span>
                        )}
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        </div>
        </div>
    );
}