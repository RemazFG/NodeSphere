const API_BASE = 'http://localhost:5000/api';

export async function fetchTelemetryLogs({ deviceId = 'all', limit = 30 } = {}) {
    const params = new URLSearchParams({
        deviceId: String(deviceId),
        limit: String(limit),
    });

    const res = await fetch(`${API_BASE}/telemetry?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to load telemetry logs');
    return res.json();
}