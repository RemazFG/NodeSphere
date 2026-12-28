const API_BASE = 'http://localhost:5000/api';

export async function submitContact(contactData) {
    const res = await fetch(`${API_BASE}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit form');
    return data;
}