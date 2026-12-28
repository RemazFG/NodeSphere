// src/pages/app/AlertsPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { fetchAlerts, resolveAlertById, deleteAlertById, } from '../../services/alertsApi';
import './AppPages.css';

    function formatRelativeTime(timestamp) {
    if (!timestamp) return '—';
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

    export default function AlertsPage() {
    const [alerts, setAlerts] = useState([]);
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [resolvingId, setResolvingId] = useState(null);
    const [resolvingAll, setResolvingAll] = useState(false);
    const [error, setError] = useState('');

    const loadAlerts = useCallback(async (isBackgroundPoll = false) => {
        try {
        if (!isBackgroundPoll) setLoading(true);
        const rows = await fetchAlerts();
        setAlerts(rows);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to load alerts');
        } finally {
        if (!isBackgroundPoll) setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAlerts(false);
        const intervalId = setInterval(() => loadAlerts(true), 5000);
        return () => clearInterval(intervalId);
    }, [loadAlerts]);

    const handleResolveAlert = async (id) => {
        try {
        setResolvingId(id);
        await resolveAlertById(id);
        setAlerts((prev) =>
            prev.map((a) =>
            a.id === id
                ? { ...a, status: 'Resolved', resolved_at: new Date().toISOString() }
                : a
            )
        );
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to resolve alert');
        } finally {
        setResolvingId(null);
        }
    };

    const handleResolveAll = async () => {
        const openAlerts = alerts.filter((a) => a.status === 'Open');
        if (openAlerts.length === 0) return;

        try {
        setResolvingAll(true);
        await Promise.all(openAlerts.map((a) => resolveAlertById(a.id)));
        const now = new Date().toISOString();
        setAlerts((prev) =>
            prev.map((a) =>
            a.status === 'Open' ? { ...a, status: 'Resolved', resolved_at: now } : a
            )
        );
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to resolve all alerts');
        } finally {
        setResolvingAll(false);
        }
    };

    const handleDeleteAlert = async (id) => {
        try {
        await deleteAlertById(id);
        setAlerts((prev) => prev.filter((a) => a.id !== id));
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to delete alert');
        }
    };

    const filtered = alerts.filter(
        (a) => filter === 'All' || a.severity === filter
    );
    const openCount = alerts.filter((a) => a.status === 'Open').length;

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>System Alerts</h3>
            <p>Monitor hardware incidents, threshold warnings, and firmware notifications.</p>
            </div>
            <button
            className="btn-app-secondary"
            onClick={handleResolveAll}
            disabled={resolvingAll || openCount === 0}
            >
            {resolvingAll ? 'Resolving...' : '✓ Mark All Resolved'}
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
                {loading ? (
                    <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: '#94a3b8', padding: '1.5rem' }}>
                        Loading alerts...
                    </td>
                    </tr>
                ) : filtered.length === 0 ? (
                    <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: '#94a3b8', padding: '1.5rem' }}>
                        No alerts found for this filter.
                    </td>
                    </tr>
                ) : (
                    filtered.map((alert) => (
                    <tr key={alert.id}>
                        <td>
                        <span className={`severity-badge ${(alert.severity || 'info').toLowerCase()}`}>
                            {alert.severity}
                        </span>
                        </td>
                        <td>
                        <strong>{alert.title}</strong>
                        </td>
                        <td style={{ fontFamily: 'monospace' }}>
                        {alert.device_code || alert.device_name || `Device #${alert.device_id}`}
                        </td>
                        <td>{formatRelativeTime(alert.created_at)}</td>
                        <td>
                        <span className={`status-pill ${alert.status === 'Resolved' ? 'online' : 'offline'}`}>
                            ● {alert.status}
                        </span>
                        </td>
                        <td style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {alert.status === 'Open' ? (
                            <button
                            className="table-action-btn"
                            disabled={resolvingId === alert.id}
                            onClick={() => handleResolveAlert(alert.id)}
                            >
                            {resolvingId === alert.id ? 'Saving...' : 'Resolve'}
                            </button>
                        ) : (
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Done</span>
                        )}
                        <button
                            className="table-action-btn"
                            style={{ color: '#dc2626' }}
                            onClick={() => handleDeleteAlert(alert.id)}
                        >
                            Delete
                        </button>
                        </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>
        </div>
        </div>
    );
}