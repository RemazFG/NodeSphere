// src/pages/app/AnalyticsPage.jsx
import { useState } from 'react';
import './AppPages.css';

const rangeData = {
    '7D': {
        payloads: '1.84M',
        latency: '138ms',
        uptime: '99.4%',
        bandwidth: '612 GB',
        bars: [
        { label: 'Mon', value: 48 },
        { label: 'Tue', value: 62 },
        { label: 'Wed', value: 55 },
        { label: 'Thu', value: 78 },
        { label: 'Fri', value: 70 },
        { label: 'Sat', value: 84 },
        { label: 'Sun', value: 94, peak: true },
        ],
    },
    '30D': {
        payloads: '7.42M',
        latency: '142ms',
        uptime: '98.9%',
        bandwidth: '2.4 TB',
        bars: [
        { label: 'Wk 1', value: 64 },
        { label: 'Wk 2', value: 72 },
        { label: 'Wk 3', value: 88, peak: true },
        { label: 'Wk 4', value: 81 },
        ],
    },
    '90D': {
        payloads: '21.9M',
        latency: '149ms',
        uptime: '99.1%',
        bandwidth: '6.8 TB',
        bars: [
        { label: 'Oct', value: 58 },
        { label: 'Nov', value: 76 },
        { label: 'Dec', value: 92, peak: true },
        ],
    },
    };

    export default function AnalyticsPage() {
    const [range, setRange] = useState('7D');
    const current = rangeData[range];

    return (
        <div className="app-page-wrapper">
        <div className="page-header-bar">
            <div>
            <h3>Telemetry Analytics</h3>
            <p>Inspect payload throughput, network latency, and protocol distribution.</p>
            </div>
            <div className="filter-pills">
            {['7D', '30D', '90D'].map((r) => (
                <button
                key={r}
                className={`filter-pill ${range === r ? 'active' : ''}`}
                onClick={() => setRange(r)}
                >
                Last {r}
                </button>
            ))}
            </div>
        </div>

        {/* KPI Row */}
        <div className="mini-stats-row">
            <div className="mini-stat-card">
            <span>Payloads Processed</span>
            <strong>{current.payloads}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Avg API Latency</span>
            <strong>{current.latency}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Fleet Uptime</span>
            <strong style={{ color: '#16a34a' }}>{current.uptime}</strong>
            </div>
            <div className="mini-stat-card">
            <span>Data Ingested</span>
            <strong>{current.bandwidth}</strong>
            </div>
        </div>

        {/* Charts Grid */}
        <div className="two-col-grid">
            <div className="app-card">
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>
                Payload Ingestion Volume ({range})
            </h4>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                Normalized peak throughput across all active gateways
            </p>
            <div className="analytics-bar-chart">
                {current.bars.map((bar) => (
                <div className="analytics-bar-col" key={bar.label}>
                    <div
                    className={`analytics-bar-fill ${bar.peak ? 'peak' : ''}`}
                    style={{ height: `${bar.value}%` }}
                    title={`${bar.value}% capacity`}
                    />
                    <span>{bar.label}</span>
                </div>
                ))}
            </div>
            </div>

            <div className="app-card">
            <h4 style={{ margin: '0 0 1.25rem 0', color: '#0f172a' }}>
                Traffic by Protocol
            </h4>
            <div className="progress-list">
                <div>
                <div className="progress-row-header">
                    <span>MQTT over TLS</span>
                    <strong>58%</strong>
                </div>
                <div className="progress-track">
                    <div className="progress-fill" style={{ width: '58%' }} />
                </div>
                </div>
                <div>
                <div className="progress-row-header">
                    <span>HTTPS REST</span>
                    <strong>27%</strong>
                </div>
                <div className="progress-track">
                    <div className="progress-fill" style={{ width: '27%', backgroundColor: '#0ea5e9' }} />
                </div>
                </div>
                <div>
                <div className="progress-row-header">
                    <span>WebSockets</span>
                    <strong>11%</strong>
                </div>
                <div className="progress-track">
                    <div className="progress-fill" style={{ width: '11%', backgroundColor: '#22c55e' }} />
                </div>
                </div>
                <div>
                <div className="progress-row-header">
                    <span>CoAP (Low-Power)</span>
                    <strong>4%</strong>
                </div>
                <div className="progress-track">
                    <div className="progress-fill" style={{ width: '4%', backgroundColor: '#f59e0b' }} />
                </div>
                </div>
            </div>
            </div>
        </div>
        </div>
    );
    }