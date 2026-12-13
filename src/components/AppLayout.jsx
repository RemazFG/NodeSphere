// src/components/AppLayout.jsx
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './AppLayout.css';

export default function AppLayout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    const navItems = [
        { name: 'Dashboard', path: '/app/overview', icon: '⊞' },
        { name: 'Devices', path: '/app/devices', icon: '📡' },
        { name: 'Analytics', path: '/app/analytics', icon: '📊' },
        { name: 'Automation', path: '/app/automation', icon: '⚡' },
        { name: 'Alerts', path: '/app/alerts', icon: '🔔' },
        { name: 'Users', path: '/app/users', icon: '👥' },
        { name: 'Settings', path: '/app/settings', icon: '⚙️' },
    ];

    const currentNav = navItems.find((item) => item.path === location.pathname) || navItems[0];

    // Close the dropdown when clicking outside of it
    useEffect(() => {
        const handleClickOutside = (e) => {
        if (menuRef.current && !menuRef.current.contains(e.target)) {
            setMenuOpen(false);
        }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNavigate = (path) => {
        setMenuOpen(false);
        navigate(path);
    };

    return (
        <div className="app-layout-wrapper">
        {/* Left Dark Sidebar */}
        <aside className="app-sidebar">
            <div className="sidebar-brand">
            <div className="brand-logo-app">⎈</div>
            <div className="brand-text">
                <strong>NodeSphere</strong>
                <span>v2.0</span>
            </div>
            </div>

            <nav className="sidebar-nav">
            {navItems.map((item) => (
                <Link
                key={item.name}
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                >
                <span className="nav-icon">{item.icon}</span>
                {item.name}
                </Link>
            ))}
            </nav>

            <div className="sidebar-back-link">
            <Link to="/sandbox" className="nav-item back-to-site-btn">
                <span className="nav-icon">←</span>
                Back to Website
            </Link>
            </div>

            <div
            className="sidebar-user-profile clickable-profile"
            onClick={() => navigate('/app/settings')}
            title="Open Account Settings"
            >
            <div className="profile-avatar-blue">A</div>
            <div className="profile-info">
                <strong>Admin User</strong>
                <span>Super Admin</span>
            </div>
            </div>
        </aside>

        {/* Main Content Area */}
        <div className="app-main-content">
            {/* Top Header */}
            <header className="app-top-header">
            <div className="header-breadcrumbs">
                <span className="breadcrumb-path">Home / {currentNav.name}</span>
                <h2>{currentNav.name === 'Dashboard' ? 'Dashboard Overview' : currentNav.name}</h2>
            </div>

            <div className="header-actions">
                <button
                className="icon-btn"
                title="View Alerts"
                onClick={() => navigate('/app/alerts')}
                >
                🔔
                </button>

                {/* Interactive Admin Account Dropdown */}
                <div className="admin-menu-wrapper" ref={menuRef}>
                <button
                    type="button"
                    className={`admin-trigger-btn ${menuOpen ? 'open' : ''}`}
                    onClick={() => setMenuOpen((prev) => !prev)}
                >
                    <div className="profile-avatar-blue small">A</div>
                    <span className="admin-label">Admin</span>
                    <span className="admin-caret">▾</span>
                </button>

                {menuOpen && (
                    <div className="admin-dropdown">
                    <div className="admin-dropdown-header">
                        <strong>Admin User</strong>
                        <span>admin@nodesphere.io</span>
                        <span className="admin-role-tag">Super Admin</span>
                    </div>

                    <div className="admin-dropdown-divider" />

                    <button
                        type="button"
                        className="admin-dropdown-item"
                        onClick={() => handleNavigate('/app/settings')}
                    >
                        ⚙️ Account Settings
                    </button>
                    <button
                        type="button"
                        className="admin-dropdown-item"
                        onClick={() => handleNavigate('/app/users')}
                    >
                        👥 Team &amp; Access
                    </button>
                    <button
                        type="button"
                        className="admin-dropdown-item"
                        onClick={() => handleNavigate('/sandbox')}
                    >
                        🌐 Back to Website
                    </button>

                    <div className="admin-dropdown-divider" />

                    <button
                        type="button"
                        className="admin-dropdown-item danger"
                        onClick={() => handleNavigate('/login')}
                    >
                        ↪ Log Out
                    </button>
                    </div>
                )}
                </div>
            </div>
            </header>

            {/* Page Content */}
            <div className="app-page-content">{children}</div>
        </div>
        </div>
    );
}