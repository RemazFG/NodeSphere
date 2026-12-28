// src/pages/app/AutomationPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { fetchRules, createRule, toggleRuleById, deleteRuleById } from '../../services/automationApi';
import './AppPages.css';

    export default function AutomationPage() {
    const [rules, setRules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newRule, setNewRule] = useState({
        name: '',
        description: '',
        metric: 'temperature',
        operator: '>',
        threshold: '',
        action: 'Send Email Alert',
    });

    const loadRules = useCallback(async () => {
        try {
        setLoading(true);
        const rows = await fetchRules();
        setRules(rows);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to load automation rules');
        } finally {
        setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRules();
    }, [loadRules]);

    const handleToggleRule = async (id) => {
        try {
        const updated = await toggleRuleById(id);
        setRules((prev) => prev.map((r) => (r.id === id ? updated : r)));
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to toggle rule');
        }
    };

    const handleAddRule = async (e) => {
        e.preventDefault();
        if (!newRule.name.trim() || newRule.threshold === '') return;

        try {
        setSaving(true);
        const created = await createRule({
            name: newRule.name.trim(),
            description: newRule.description.trim(),
            metric: newRule.metric,
            operator: newRule.operator,
            threshold: Number(newRule.threshold),
            action: newRule.action,
            is_active: 1,
        });
        setRules((prev) => [created, ...prev]);
        setNewRule({
            name: '',
            description: '',
            metric: 'temperature',
            operator: '>',
            threshold: '',
            action: 'Send Email Alert',
        });
        setShowModal(false);
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to create rule');
        } finally {
        setSaving(false);
        }
    };

    const handleDeleteRule = async (id, name) => {
        if (!window.confirm(`Delete automation rule "${name}"?`)) return;
        try {
        await deleteRuleById(id);
        setRules((prev) => prev.filter((r) => r.id !== id));
        setError('');
        } catch (err) {
        setError(err.message || 'Failed to delete rule');
        }
    };

    const activeCount = rules.filter((r) => Boolean(r.is_active)).length;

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
            <strong>{rules.reduce((sum, r) => sum + (Number(r.run_count) || 0), 0)}</strong>
            </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {loading ? (
            <div className="app-card" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                Loading automation rules...
            </div>
            ) : rules.length === 0 ? (
            <div className="app-card" style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                No automation rules yet. Click <strong>+ Create Rule</strong> to add one.
            </div>
            ) : (
            rules.map((rule) => (
                <div className="rule-card" key={rule.id}>
                <div className="rule-info">
                    <h4>{rule.name}</h4>
                    <p>{rule.description || 'Custom automated telemetry workflow.'}</p>
                    <div className="rule-meta">
                    <span className="rule-chip">
                        IF {rule.metric} {rule.operator} {rule.threshold}
                    </span>
                    <span className="rule-chip">THEN {rule.action}</span>
                    <span>{rule.run_count ?? 0} runs</span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <label className="switch" title="Toggle rule">
                    <input
                        type="checkbox"
                        checked={Boolean(rule.is_active)}
                        onChange={() => handleToggleRule(rule.id)}
                    />
                    <span className="slider" />
                    </label>
                    <button
                    type="button"
                    className="table-action-btn"
                    style={{ color: '#dc2626' }}
                    onClick={() => handleDeleteRule(rule.id, rule.name)}
                    >
                    Delete
                    </button>
                </div>
                </div>
            ))
            )}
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
                    placeholder="e.g. Overheat Shutdown Guard"
                    value={newRule.name}
                    onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                    required
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 0.8fr 1fr', gap: '0.75rem' }}>
                    <div className="modal-field">
                    <label>Metric</label>
                    <select
                        value={newRule.metric}
                        onChange={(e) => setNewRule({ ...newRule, metric: e.target.value })}
                    >
                        <option value="temperature">temperature</option>
                        <option value="cpu_usage">cpu_usage</option>
                        <option value="signal_strength">signal_strength</option>
                        <option value="payload_size_kb">payload_size_kb</option>
                    </select>
                    </div>

                    <div className="modal-field">
                    <label>Operator</label>
                    <select
                        value={newRule.operator}
                        onChange={(e) => setNewRule({ ...newRule, operator: e.target.value })}
                    >
                        <option value=">">&gt;</option>
                        <option value=">=">&gt;=</option>
                        <option value="<">&lt;</option>
                        <option value="<=">&lt;=</option>
                        <option value="==">==</option>
                    </select>
                    </div>

                    <div className="modal-field">
                    <label>Threshold</label>
                    <input
                        type="number"
                        step="any"
                        placeholder="e.g. 85"
                        value={newRule.threshold}
                        onChange={(e) => setNewRule({ ...newRule, threshold: e.target.value })}
                        required
                    />
                    </div>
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
                    <button type="submit" className="btn-app-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Rule'}
                    </button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
}