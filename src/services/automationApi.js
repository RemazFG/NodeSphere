const API_BASE = 'http://localhost:5000/api';

export async function fetchRules() {
    const res = await fetch(`${API_BASE}/automation`);
    if (!res.ok) throw new Error('Failed to load automation rules');
    return res.json();
}

export async function createRule(ruleData) {
    const res = await fetch(`${API_BASE}/automation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create automation rule');
    return data;
}

export async function toggleRuleById(id) {
    const res = await fetch(`${API_BASE}/automation/${id}/toggle`, {
        method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to toggle automation rule');
    return res.json();
}

export async function deleteRuleById(id) {
    const res = await fetch(`${API_BASE}/automation/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete automation rule');
    return res.json();
}