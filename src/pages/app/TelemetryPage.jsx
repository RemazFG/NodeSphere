import { useCallback, useEffect, useState } from 'react';
import { fetchDevices } from '../../services/devicesApi';
import { fetchTelemetryLogs } from '../../services/telemetryApi';
import TelemetryCharts from '../../components/TelemetryCharts';
import './AppPages.css';

export default function TelemetryPage() {
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState('all');
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDevices()
        .then(setDevices)
        .catch(() => {});
    }, []);

    const loadLogs = useCallback(
        async (isPoll = false) => {
        try {
            if (!isPoll) setLoading(true);
            const rows = await fetchTelemetryLogs({ deviceId: selectedDevice, limit: 30 });
            setLogs(rows);
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to load telemetry');
        } finally {
            if (!isPoll) setLoading(false);
        }
        },
        [selectedDevice]
    );

    useEffect(() => {
        loadLogs(false);
        const id = setInterval(() => loadLogs(true), 5000);
        return () => clearInterval(id);
    }, [loadLogs]);

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>Telemetry Analytics</h3>
            <p>Live 5-second streams from <code>telemetry_logs</code> across your fleet.</p>
            </div>

            <select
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
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
            <div className="app-card" style={{ padding: '2rem', textAlign: 'center' }}>
            Loading telemetry charts...
            </div>
        ) : (
            <TelemetryCharts logs={logs} />
        )}
        </div>
    );
}