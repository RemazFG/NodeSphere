// src/pages/app/UsersPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { fetchUsers, createUser, updateUserById, deleteUserById } from '../../services/usersApi';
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

    function getStatusClass(status = '') {
    const s = status.toLowerCase();
    if (s === 'online' || s === 'active') return 'online';
    if (s === 'warning' || s === 'pending') return 'warning';
    return 'offline';
    }

    export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [invite, setInvite] = useState({ name: '', email: '', role: 'Engineer' });

    const loadUsers = useCallback(async () => {
        try {
        setLoading(true);
        const rows = await fetchUsers();
        setUsers(rows);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to load team members');
        } finally {
        setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const handleInvite = async (e) => {
        e.preventDefault();
        if (!invite.name.trim() || !invite.email.trim()) return;

        try {
        setSaving(true);
        const created = await createUser({
            name: invite.name.trim(),
            email: invite.email.trim(),
            role: invite.role,
            status: 'Online',
        });

        setUsers((prev) => [created, ...prev]);
        setInvite({ name: '', email: '', role: 'Engineer' });
        setShowModal(false);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to invite team member');
        } finally {
        setSaving(false);
        }
    };

    const handleRoleChange = async (id, newRole) => {
        try {
        setUpdatingId(id);
        const updated = await updateUserById(id, { role: newRole });
        setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to update user role');
        } finally {
        setUpdatingId(null);
        }
    };

    const handleRemove = async (id, name) => {
        if (!window.confirm(`Remove "${name}" from the workspace?`)) return;

        try {
        setDeletingId(id);
        await deleteUserById(id);
        setUsers((prev) => prev.filter((u) => u.id !== id));
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to remove user');
        } finally {
        setDeletingId(null);
        }
    };

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>Team & Access Control</h3>
            <p>Manage workspace members, API permissions, and role assignments.</p>
            </div>
            <button className="btn-app-primary" onClick={() => setShowModal(true)}>
            + Invite Member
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

        <div className="app-card">
            <div className="app-table-container">
            <table className="app-table">
                <thead>
                <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined / Active</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {loading ? (
                    <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8', padding: '1.5rem' }}>
                        Loading team members...
                    </td>
                    </tr>
                ) : users.length === 0 ? (
                    <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8', padding: '1.5rem' }}>
                        No team members yet. Click <strong>+ Invite Member</strong> to add one.
                    </td>
                    </tr>
                ) : (
                    users.map((user) => (
                    <tr key={user.id}>
                        <td>
                        <div className="device-name-cell">
                            <strong>{user.full_name || user.name}</strong>
                            <span>{user.email}</span>
                        </div>
                        </td>
                        <td>
                        <select
                            className="role-select"
                            value={user.role}
                            disabled={updatingId === user.id}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        >
                            <option value="Super Admin">Super Admin</option>
                            <option value="Engineer">Engineer</option>
                            <option value="Analyst">Analyst</option>
                            <option value="Field Tech">Field Tech</option>
                        </select>
                        </td>
                        <td>
                        <span className={`status-pill ${getStatusClass(user.status)}`}>
                            ● {user.status || 'Active'}
                        </span>
                        </td>
                        <td>{formatRelativeTime(user.last_active || user.created_at)}</td>
                        <td>
                        <button
                            className="table-action-btn danger"
                            disabled={deletingId === user.id}
                            onClick={() => handleRemove(user.id, user.full_name || user.name)}
                        >
                            {deletingId === user.id ? 'Removing...' : 'Remove'}
                        </button>
                        </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>
        </div>

        {showModal && (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h3>Invite Team Member</h3>
                <form className="modal-form" onSubmit={handleInvite}>
                <div className="modal-field">
                    <label>Full Name</label>
                    <input
                    type="text"
                    placeholder="e.g. Sara Al-Qahtani"
                    value={invite.name}
                    onChange={(e) => setInvite({ ...invite, name: e.target.value })}
                    required
                    />
                </div>
                <div className="modal-field">
                    <label>Work Email</label>
                    <input
                    type="email"
                    placeholder="sara@company.com"
                    value={invite.email}
                    onChange={(e) => setInvite({ ...invite, email: e.target.value })}
                    required
                    />
                </div>
                <div className="modal-field">
                    <label>Role</label>
                    <select
                    value={invite.role}
                    onChange={(e) => setInvite({ ...invite, role: e.target.value })}
                    >
                    <option value="Engineer">Engineer</option>
                    <option value="Analyst">Analyst</option>
                    <option value="Field Tech">Field Tech</option>
                    <option value="Super Admin">Super Admin</option>
                    </select>
                </div>
                <div className="modal-actions">
                    <button
                    type="button"
                    className="btn-app-secondary"
                    onClick={() => setShowModal(false)}
                    >
                    Cancel
                    </button>
                    <button type="submit" className="btn-app-primary" disabled={saving}>
                    {saving ? 'Sending...' : 'Send Invite'}
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
}