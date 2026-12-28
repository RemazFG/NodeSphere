const API_BASE = 'http://localhost:5000/api';

export async function fetchAlerts({ status = 'All', severity = 'All' } = {}) {
    const params = new URLSearchParams({ status, severity });
    const res = await fetch(`${API_BASE}/alerts?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to load alerts');
    return res.json();
}

export async function resolveAlertById(id) {
    const res = await fetch(`${API_BASE}/alerts/${id}/resolve`, {
        method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to resolve alert');
    return res.json();
}

export async function deleteAlertById(id) {
    const res = await fetch(`${API_BASE}/alerts/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete alert');
    return res.json();
}