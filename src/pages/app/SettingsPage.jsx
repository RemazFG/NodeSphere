// src/pages/app/SettingsPage.jsx
import { useState } from 'react';
import './AppPages.css';

export default function SettingsPage() {
    const [workspace, setWorkspace] = useState({
        orgName: 'NodeSphere Production',
        region: 'me-central-1 (Riyadh)',
        email: 'admin@nodesphere.io',
        retention: '90 Days',
    });

    const [apiKey, setApiKey] = useState('ns_live_9f8a7d6c5b4e3a2109f8a7d6c');
    const [copied, setCopied] = useState(false);
    const [saved, setSaved] = useState(false);

    const [prefs, setPrefs] = useState({
        criticalAlerts: true,
        weeklyDigest: true,
        autoBuffer: true,
    });

    const handleSave = (e) => {
        e.preventDefault();
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleCopyKey = () => {
        navigator.clipboard.writeText(apiKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleRegenerateKey = () => {
        const randomHex = Math.random().toString(16).substring(2, 18) + Math.random().toString(16).substring(2, 10);
        setApiKey(`ns_live_${randomHex}`);
    };

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>Platform Settings</h3>
            <p>Configure your workspace profile, API credentials, and alert preferences.</p>
            </div>
            {saved && <span className="save-banner">✓ Changes saved successfully</span>}
        </div>

        {/* Workspace Profile */}
        <div className="app-card">
            <h4 style={{ margin: '0 0 1.25rem 0', color: '#0f172a' }}>Workspace Configuration</h4>
            <form onSubmit={handleSave}>
            <div className="settings-form-grid">
                <div className="modal-field">
                <label>Organization Name</label>
                <input
                    type="text"
                    value={workspace.orgName}
                    onChange={(e) => setWorkspace({ ...workspace, orgName: e.target.value })}
                />
                </div>
                <div className="modal-field">
                <label>Primary Admin Email</label>
                <input
                    type="email"
                    value={workspace.email}
                    onChange={(e) => setWorkspace({ ...workspace, email: e.target.value })}
                />
                </div>
                <div className="modal-field">
                <label>Data Ingestion Region</label>
                <select
                    value={workspace.region}
                    onChange={(e) => setWorkspace({ ...workspace, region: e.target.value })}
                >
                    <option value="me-central-1 (Riyadh)">me-central-1 (Riyadh)</option>
                    <option value="eu-central-1 (Frankfurt)">eu-central-1 (Frankfurt)</option>
                    <option value="us-east-1 (N. Virginia)">us-east-1 (N. Virginia)</option>
                </select>
                </div>
                <div className="modal-field">
                <label>Telemetry Retention</label>
                <select
                    value={workspace.retention}
                    onChange={(e) => setWorkspace({ ...workspace, retention: e.target.value })}
                >
                    <option value="30 Days">30 Days</option>
                    <option value="90 Days">90 Days</option>
                    <option value="1 Year">1 Year</option>
                </select>
                </div>
            </div>
            <button type="submit" className="btn-app-primary">
                Save Changes
            </button>
            </form>
        </div>

        {/* API Keys & Notifications */}
        <div className="two-col-grid">
            <div className="app-card">
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>API Access Token</h4>
            <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#64748b' }}>
                Use this JWT bearer token to authenticate edge gateways and REST telemetry calls.
            </p>
            <div className="api-key-box">
                <code>{apiKey}</code>
                <button type="button" className="btn-app-secondary" onClick={handleCopyKey}>
                {copied ? 'Copied!' : 'Copy'}
                </button>
            </div>
            <button type="button" className="btn-app-secondary" onClick={handleRegenerateKey}>
                ↻ Regenerate Token
            </button>
            </div>

            <div className="app-card">
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Notifications & Buffering</h4>
            <div className="toggle-row">
                <div>
                <strong>Critical Alert Emails</strong>
                <span>Instant email when a gateway goes offline</span>
                </div>
                <label className="switch">
                <input
                    type="checkbox"
                    checked={prefs.criticalAlerts}
                    onChange={() => setPrefs({ ...prefs, criticalAlerts: !prefs.criticalAlerts })}
                />
                <span className="slider" />
                </label>
            </div>
            <div className="toggle-row">
                <div>
                <strong>Weekly Fleet Digest</strong>
                <span>Summary of uptime and payload volume</span>
                </div>
                <label className="switch">
                <input
                    type="checkbox"
                    checked={prefs.weeklyDigest}
                    onChange={() => setPrefs({ ...prefs, weeklyDigest: !prefs.weeklyDigest })}
                />
                <span className="slider" />
                </label>
            </div>
            <div className="toggle-row">
                <div>
                <strong>Offline Edge Buffering</strong>
                <span>Queue payloads locally during network drops</span>
                </div>
                <label className="switch">
                <input
                    type="checkbox"
                    checked={prefs.autoBuffer}
                    onChange={() => setPrefs({ ...prefs, autoBuffer: !prefs.autoBuffer })}
                />
                <span className="slider" />
                </label>
            </div>
            </div>
        </div>
        </div>
    );
}