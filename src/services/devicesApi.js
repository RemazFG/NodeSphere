const API_BASE = 'http://localhost:5000/api';

export async function fetchDevices() {
    const res = await fetch(`${API_BASE}/devices`);
    if (!res.ok) throw new Error('Failed to load devices');
    return res.json();
}

export async function createDevice(payload) {
    const res = await fetch(`${API_BASE}/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create device');
    return data;
}

export async function deleteDeviceById(id) {
    const res = await fetch(`${API_BASE}/devices/${id}`, {
        method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete device');
    return data;
}


export async function fetchTelemetryLogs({ deviceId = 'all', limit = 30 } = {}) {
    const params = new URLSearchParams({
        deviceId: String(deviceId),
        limit: String(limit),
    });

    const res = await fetch(`${API_BASE}/telemetry?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to load telemetry logs');
    return res.json();
}