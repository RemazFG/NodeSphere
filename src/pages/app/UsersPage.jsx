// src/pages/app/UsersPage.jsx
import { useState } from 'react';
import './AppPages.css';

const initialUsers = [
    { id: 1, name: 'Elena Vasquez', email: 'elena@nodesphere.io', role: 'Super Admin', status: 'Online', lastActive: 'just now' },
    { id: 2, name: 'Marcus Chen', email: 'marcus@nodesphere.io', role: 'Engineer', status: 'Online', lastActive: '14m ago' },
    { id: 3, name: 'Priya Sharma', email: 'priya@nodesphere.io', role: 'Analyst', status: 'Online', lastActive: '1h ago' },
    { id: 4, name: 'Omar Al-Harbi', email: 'omar@nodesphere.io', role: 'Field Tech', status: 'Offline', lastActive: '1d ago' },
    ];

    export default function UsersPage() {
    const [users, setUsers] = useState(initialUsers);
    const [showModal, setShowModal] = useState(false);
    const [invite, setInvite] = useState({ name: '', email: '', role: 'Engineer' });

    const handleInvite = (e) => {
        e.preventDefault();
        if (!invite.name.trim() || !invite.email.trim()) return;

        setUsers([
        ...users,
        {
            id: Date.now(),
            name: invite.name.trim(),
            email: invite.email.trim(),
            role: invite.role,
            status: 'Online',
            lastActive: 'Invited just now',
        },
        ]);
        setInvite({ name: '', email: '', role: 'Engineer' });
        setShowModal(false);
    };

    const handleRoleChange = (id, newRole) => {
        setUsers(users.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
    };

    const handleRemove = (id) => {
        setUsers(users.filter((u) => u.id !== id));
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

        <div className="app-card">
            <div className="app-table-container">
            <table className="app-table">
                <thead>
                <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Active</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                    <tr key={user.id}>
                    <td>
                        <div className="device-name-cell">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                        </div>
                    </td>
                    <td>
                        <select
                        className="role-select"
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        >
                        <option value="Super Admin">Super Admin</option>
                        <option value="Engineer">Engineer</option>
                        <option value="Analyst">Analyst</option>
                        <option value="Field Tech">Field Tech</option>
                        </select>
                    </td>
                    <td>
                        <span className={`status-pill ${user.status.toLowerCase()}`}>
                        ● {user.status}
                        </span>
                    </td>
                    <td>{user.lastActive}</td>
                    <td>
                        <button
                        className="table-action-btn danger"
                        onClick={() => handleRemove(user.id)}
                        >
                        Remove
                        </button>
                    </td>
                    </tr>
                ))}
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
                    <button type="submit" className="btn-app-primary">
                    Send Invite
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
}