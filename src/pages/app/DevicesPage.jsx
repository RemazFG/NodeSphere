// src/pages/app/DevicesPage.jsx
import { useState } from 'react';
import './AppPages.css';

const initialDevices = [
    { id: 'ND-001', name: 'iot-gateway-001', type: 'Gateway', location: 'Building A', status: 'Online', signal: '98%', firmware: 'v2.4.1', lastSeen: 'just now' },
    { id: 'ND-042', name: 'sensor-hub-042', type: 'Hub', location: 'Floor 3', status: 'Online', signal: '92%', firmware: 'v2.4.1', lastSeen: '2s ago' },
    { id: 'ND-018', name: 'edge-unit-018', type: 'Edge', location: 'Warehouse', status: 'Warning', signal: '67%', firmware: 'v2.3.8', lastSeen: '8s ago' },
    { id: 'ND-009', name: 'field-ctrl-009', type: 'Controller', location: 'Zone B', status: 'Online', signal: '85%', firmware: 'v2.4.0', lastSeen: '12s ago' },
    { id: 'ND-005', name: 'monitor-v3-005', type: 'Monitor', location: 'Server Rm', status: 'Online', signal: '100%', firmware: 'v2.4.1', lastSeen: '30s ago' },
    { id: 'ND-077', name: 'pump-sensor-077', type: 'Sensor', location: 'Site C - North', status: 'Offline', signal: '0%', firmware: 'v2.2.0', lastSeen: '2h ago' },
    ];

    export default function DevicesPage() {
    const [devices, setDevices] = useState(initialDevices);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [showModal, setShowModal] = useState(false);

    // New Device Form State
    const [newDevice, setNewDevice] = useState({
        name: '',
        type: 'Sensor',
        location: '',
    });

    const filteredDevices = devices.filter((device) => {
        const matchesSearch =
        device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.id.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'All' || device.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleAddDevice = (e) => {
        e.preventDefault();
        if (!newDevice.name.trim() || !newDevice.location.trim()) return;

        const created = {
        id: `ND-${Math.floor(100 + Math.random() * 900)}`,
        name: newDevice.name.trim(),
        type: newDevice.type,
        location: newDevice.location.trim(),
        status: 'Online',
        signal: '100%',
        firmware: 'v2.4.1',
        lastSeen: 'just now',
        };

        setDevices([created, ...devices]);
        setNewDevice({ name: '', type: 'Sensor', location: '' });
        setShowModal(false);
    };

    const handleDelete = (id) => {
        setDevices(devices.filter((d) => d.id !== id));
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
                {filteredDevices.map((device) => (
                    <tr key={device.id}>
                    <td>
                        <div className="device-name-cell">
                        <strong>{device.name}</strong>
                        <span>{device.id}</span>
                        </div>
                    </td>
                    <td>{device.type}</td>
                    <td>{device.location}</td>
                    <td>
                        <span className={`status-pill ${device.status.toLowerCase()}`}>
                        ● {device.status}
                        </span>
                    </td>
                    <td><strong>{device.signal}</strong></td>
                    <td>{device.firmware}</td>
                    <td>{device.lastSeen}</td>
                    <td>
                        <button
                        className="table-action-btn danger"
                        onClick={() => handleDelete(device.id)}
                        >
                        Remove
                        </button>
                    </td>
                    </tr>
                ))}
                {filteredDevices.length === 0 && (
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
                <div className="modal-actions">
                    <button
                    type="button"
                    className="btn-app-secondary"
                    onClick={() => setShowModal(false)}
                    >
                    Cancel
                    </button>
                    <button type="submit" className="btn-app-primary">
                    Add Device
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
}