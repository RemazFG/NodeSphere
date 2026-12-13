// src/pages/app/AutomationPage.jsx
import { useState } from 'react';
import './AppPages.css';

const initialRules = [
    {
        id: 1,
        name: 'Overheat Shutdown Guard',
        description: 'Automatically trigger cooling relay and send critical alert when temperature spikes.',
        trigger: 'temp_c > 85',
        action: 'Webhook + Relay OFF',
        runs: 14,
        active: true,
    },
    {
        id: 2,
        name: 'Offline Gateway Escalation',
        description: 'Notify on-call engineer via email if any gateway misses 3 consecutive heartbeats.',
        trigger: 'heartbeat_missed >= 3',
        action: 'Send Email Alert',
        runs: 6,
        active: true,
    },
    {
        id: 3,
        name: 'Nightly Firmware Sync',
        description: 'Push staged firmware patches to idle warehouse sensors at 02:00 UTC.',
        trigger: 'cron(0 2 * * *)',
        action: 'OTA Firmware Push',
        runs: 42,
        active: false,
    },
    ];

    export default function AutomationPage() {
    const [rules, setRules] = useState(initialRules);
    const [showModal, setShowModal] = useState(false);
    const [newRule, setNewRule] = useState({
        name: '',
        description: '',
        trigger: '',
        action: 'Send Email Alert',
    });

    const toggleRule = (id) => {
        setRules(rules.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
    };

    const handleAddRule = (e) => {
        e.preventDefault();
        if (!newRule.name.trim() || !newRule.trigger.trim()) return;

        setRules([
        {
            id: Date.now(),
            name: newRule.name.trim(),
            description: newRule.description.trim() || 'Custom automated telemetry workflow.',
            trigger: newRule.trigger.trim(),
            action: newRule.action,
            runs: 0,
            active: true,
        },
        ...rules,
        ]);
        setNewRule({ name: '', description: '', trigger: '', action: 'Send Email Alert' });
        setShowModal(false);
    };

    const activeCount = rules.filter((r) => r.active).length;

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>Automation Rules</h3>
            <p>Configure threshold triggers, webhooks, and automated device actions.</p>
            </div>
            <button className="btn-app-primary" onClick={() => setShowModal(true)}>
            + Create Rule
            </button>
        </div>

        <div className="mini-stats-row">
            <div className="mini-stat-card">
            <span>Total Rules</span>
            <strong>{rules.length}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Active Rules</span>
            <strong style={{ color: '#16a34a' }}>{activeCount}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Paused</span>
            <strong style={{ color: '#64748b' }}>{rules.length - activeCount}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Total Executions</span>
            <strong>{rules.reduce((sum, r) => sum + r.runs, 0)}</strong>
            </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {rules.map((rule) => (
            <div className="rule-card" key={rule.id}>
                <div className="rule-info">
                <h4>{rule.name}</h4>
                <p>{rule.description}</p>
                <div className="rule-meta">
                    <span className="rule-chip">IF {rule.trigger}</span>
                    <span className="rule-chip">THEN {rule.action}</span>
                    <span>{rule.runs} runs</span>
                </div>
                </div>

                <label className="switch" title="Toggle rule">
                <input
                    type="checkbox"
                    checked={rule.active}
                    onChange={() => toggleRule(rule.id)}
                />
                <span className="slider" />
                </label>
            </div>
            ))}
        </div>

        {showModal && (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <h3>Create Automation Rule</h3>
                <form className="modal-form" onSubmit={handleAddRule}>
                <div className="modal-field">
                    <label>Rule Name</label>
                    <input
                    type="text"
                    placeholder="e.g. Low Battery Warning"
                    value={newRule.name}
                    onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                    required
                    />
                </div>
                <div className="modal-field">
                    <label>Trigger Condition</label>
                    <input
                    type="text"
                    placeholder="e.g. battery_pct < 15"
                    value={newRule.trigger}
                    onChange={(e) => setNewRule({ ...newRule, trigger: e.target.value })}
                    required
                    />
                </div>
                <div className="modal-field">
                    <label>Action</label>
                    <select
                    value={newRule.action}
                    onChange={(e) => setNewRule({ ...newRule, action: e.target.value })}
                    >
                    <option value="Send Email Alert">Send Email Alert</option>
                    <option value="Webhook Dispatch">Webhook Dispatch</option>
                    <option value="Restart Device">Restart Device</option>
                    <option value="Log Incident">Log Incident</option>
                    </select>
                </div>
                <div className="modal-field">
                    <label>Description</label>
                    <input
                    type="text"
                    placeholder="Short note on what this rule handles"
                    value={newRule.description}
                    onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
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
                    Save Rule
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
}