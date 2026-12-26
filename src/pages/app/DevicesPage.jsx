// src/pages/app/DevicesPage.jsx
import { useCallback, useEffect, useState } from 'react';
import {
    createDevice,
    deleteDeviceById,
    fetchDevices,
}   from '../../services/devicesApi';
    import './AppPages.css';

    function formatLastSeen(timestamp) {
        if (!timestamp) return 'Never';
        const parsed = new Date(timestamp);
        if (Number.isNaN(parsed.getTime())) return String(timestamp);

        const diffSeconds = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 1000));
        if (diffSeconds < 5) return 'just now';
        if (diffSeconds < 60) return `${diffSeconds}s ago`;

        const diffMinutes = Math.floor(diffSeconds / 60);
        if (diffMinutes < 60) return `${diffMinutes}m ago`;

        const diffHours = Math.floor(diffMinutes / 60);
        if (diffHours < 24) return `${diffHours}h ago`;

        return parsed.toLocaleDateString();
    }

    export default function DevicesPage() {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [createdKeyNotice, setCreatedKeyNotice] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [showModal, setShowModal] = useState(false);

    // New Device Form State
    const [newDevice, setNewDevice] = useState({
        name: '',
        type: 'Sensor',
        location: '',
        firmware: 'v2.4.1',
    });

    const loadDevices = useCallback(async (isBackgroundPoll = false) => {
        try {
        if (!isBackgroundPoll) setLoading(true);
        const rows = await fetchDevices();
        setDevices(rows);
        setError('');
        } catch (err) {
        setError(err.message || 'Unable to load devices from API');
        } finally {
        if (!isBackgroundPoll) setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDevices(false);

        const intervalId = setInterval(() => {
        loadDevices(true);
        }, 5000);

        return () => clearInterval(intervalId);
    }, [loadDevices]);

    const filteredDevices = devices.filter((device) => {
        const code = (device.device_code || '').toLowerCase();
        const name = (device.name || '').toLowerCase();
        const location = (device.location || '').toLowerCase();
        const term = searchTerm.toLowerCase();

        const matchesSearch =
        name.includes(term) || location.includes(term) || code.includes(term);

        const matchesStatus = statusFilter === 'All' || device.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleAddDevice = async (e) => {
        e.preventDefault();
        if (!newDevice.name.trim() || !newDevice.location.trim()) return;

        try {
        setSubmitting(true);
        const created = await createDevice({
            name: newDevice.name.trim(),
            type: newDevice.type,
            location: newDevice.location.trim(),
            firmware: newDevice.firmware.trim() || 'v2.4.1',
        });

        setDevices((prev) => [created, ...prev]);
        if (created.api_key) {
            setCreatedKeyNotice({
            name: created.name,
            apiKey: created.api_key,
            });
        }

        setNewDevice({ name: '', type: 'Sensor', location: '', firmware: 'v2.4.1' });
        setShowModal(false);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to register device');
        } finally {
        setSubmitting(false);
        }
    };

    const handleDelete = async (id, deviceName) => {
        const confirmed = window.confirm(`Remove "${deviceName}" and its telemetry history?`);
        if (!confirmed) return;

        try {
            setDeletingId(id);
            await deleteDeviceById(id);
            setDevices((prev) => prev.filter((d) => d.id !== id));
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to remove device');
        } finally {
            setDeletingId(null);
        }
    };

    const onlineCount = devices.filter((d) => d.status === 'Online').length;
    const warningCount = devices.filter((d) => d.status === 'Warning').length;
    const offlineCount = devices.filter((d) => d.status === 'Offline').length;

    return (
        <div className="app-page-wrapper">
        {/* Top Header */}
        <div className="page-header-bar">
            <div>
            <h3>Connected Fleet</h3>
            <p>Register, monitor, and manage all active IoT nodes across your locations.</p>
            </div>
            <button className="btn-app-primary" onClick={() => setShowModal(true)}>
            + Register Device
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

        {createdKeyNotice && (
            <div
            style={{
                background: '#f0fdf4',
                color: '#166534',
                border: '1px solid #bbf7d0',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
            }}
            >
            <div>
                <strong>{createdKeyNotice.name}</strong> registered. API key:{' '}
                <code>{createdKeyNotice.apiKey}</code>
            </div>
            <button
                type="button"
                className="btn-app-secondary"
                onClick={() => setCreatedKeyNotice(null)}
            >
                Dismiss
            </button>
            </div>
        )}

        {/* Mini Summary Row */}
        <div className="mini-stats-row">
            <div className="mini-stat-card">
            <span>Total Fleet</span>
            <strong>{devices.length}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Online</span>
            <strong style={{ color: '#16a34a' }}>{onlineCount}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Warnings</span>
            <strong style={{ color: '#d97706' }}>{warningCount}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Offline</span>
            <strong style={{ color: '#dc2626' }}>{offlineCount}</strong>
            </div>
        </div>

        {/* Table Card */}
        <div className="app-card">
            <div className="table-toolbar">
            <input
                type="text"
                className="search-input"
                placeholder="Search by device name, ID, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="filter-pills">
                {['All', 'Online', 'Warning', 'Offline'].map((status) => (
                <button
                    key={status}
                    type="button"
                    className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                >
                    {status}
                </button>
                ))}
            </div>
            </div>

            <div className="app-table-container">
            <table className="app-table">
                <thead>
                <tr>
                    <th>Device</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Signal</th>
                    <th>Firmware</th>
                    <th>Last Seen</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {loading ? (
                    <tr>
                    <td colSpan="8" style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                        Loading devices from MySQL...
                    </td>
                    </tr>
                ) : (
                    filteredDevices.map((device) => (
                    <tr key={device.id}>
                        <td>
                        <div className="device-name-cell">
                            <strong>{device.name}</strong>
                            <span>{device.device_code}</span>
                        </div>
                        </td>
                        <td>{device.type}</td>
                        <td>{device.location}</td>
                        <td>
                        <span className={`status-pill ${(device.status || 'offline').toLowerCase()}`}>
                            ● {device.status}
                        </span>
                        </td>
                        <td>
                        <strong>{device.signal_strength ?? 0}%</strong>
                        </td>
                        <td>{device.firmware}</td>
                        <td>{formatLastSeen(device.last_seen)}</td>
                        <td>
                        <button
                            type="button"
                            className="table-action-btn danger"
                            disabled={deletingId === device.id}
                            onClick={() => handleDelete(device.id, device.name)}
                            >
                            {deletingId === device.id ? 'Removing...' : 'Remove'}
                        </button>
                        </td>
                    </tr>
                    ))
                )}

                {!loading && filteredDevices.length === 0 && (
                    <tr>
                    <td colSpan="8" style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                        No devices match your filter.
                    </td>
                    </tr>
                )}
                </tbody>
            </table>
            </div>
        </div>

        {/* Register Device Modal */}
        {showModal && (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h3>Register New Device</h3>
                <form className="modal-form" onSubmit={handleAddDevice}>
                <div className="modal-field">
                    <label>Device Name</label>
                    <input
                    type="text"
                    placeholder="e.g. thermal-sensor-099"
                    value={newDevice.name}
                    onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
                    required
                    />
                </div>
                <div className="modal-field">
                    <label>Hardware Type</label>
                    <select
                    value={newDevice.type}
                    onChange={(e) => setNewDevice({ ...newDevice, type: e.target.value })}
                    >
                    <option value="Sensor">Sensor</option>
                    <option value="Gateway">Gateway</option>
                    <option value="Hub">Hub</option>
                    <option value="Edge">Edge</option>
                    <option value="Controller">Controller</option>
                    <option value="Monitor">Monitor</option>
                    </select>
                </div>
                <div className="modal-field">
                    <label>Location</label>
                    <input
                    type="text"
                    placeholder="e.g. Warehouse B"
                    value={newDevice.location}
                    onChange={(e) => setNewDevice({ ...newDevice, location: e.target.value })}
                    required
                    />
                </div>
                <div className="modal-field">
                    <label>Firmware</label>
                    <input
                    type="text"
                    placeholder="e.g. v2.4.1"
                    value={newDevice.firmware}
                    onChange={(e) => setNewDevice({ ...newDevice, firmware: e.target.value })}
                    />
                </div>
                <div className="modal-actions">
                    <button
                    type="button"
                    className="btn-app-secondary"
                    onClick={() => setShowModal(false)}
                    >
                    Cancel
                    </button>
                    <button type="submit" className="btn-app-primary" disabled={submitting}>
                    {submitting ? 'Registering...' : 'Add Device'}
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
}