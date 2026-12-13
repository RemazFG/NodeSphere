// src/components/Footer.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import instagram from '../assets/footerIcons/instagram.png';
import x from '../assets/footerIcons/x.png';
import linkedin from '../assets/footerIcons/linkedin.png';
import youtube from '../assets/footerIcons/youtube.png';

import './Footer.css';

export default function Footer() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [isSubscribed, setIsSubscribed] = useState(false);

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (!email.trim()) return;
        setIsSubscribed(true);
        setEmail('');
    };

    // Scrolls to the top when navigating to a different page
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Navigates to the Home page and scrolls smoothly to a specific section
    const handleSectionNav = (e, sectionId) => {
        e.preventDefault();
        navigate('/');
        setTimeout(() => {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    return (
        <footer className="app-footer">
            {/* Newsletter Section */}
            <div className="footer-newsletter">
                <div className="newsletter-text">
                    <h3>Join our newsletter</h3>
                    <p>Get technical updates on NodeSphere infrastructure and device management</p>
                </div>
                <div className="newsletter-form-container">
                    <form className="newsletter-form" onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="newsletter-input"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (isSubscribed) setIsSubscribed(false);
                            }}
                            required
                        />
                        <button type="submit" className="newsletter-submit">
                            Subscribe
                        </button>
                    </form>

                    {isSubscribed ? (
                        <p className="newsletter-success">
                            ✓ Subscribed! You'll receive our latest NodeSphere updates.
                        </p>
                    ) : (
                        <p className="newsletter-disclaimer">
                            By subscribing you agree to our Privacy Policy
                        </p>
                    )}
                </div>
            </div>

            {/* Main Links Grid */}
            <div className="footer-links-grid">
                <div className="footer-logo-col">
                    <Link to="/" onClick={scrollToTop}>
                        <img src={logo} alt="NodeSphere Logo" className="footer-logo" />
                    </Link>
                </div>

                <div className="footer-nav-col">
                    <h4>Product</h4>
                    <Link to="/" onClick={scrollToTop}>Overview</Link>
                    <Link to="/sandbox" onClick={scrollToTop}>Sandbox</Link>
                    <Link to="/docs" onClick={scrollToTop}>API Specs</Link>
                    <Link to="/docs" onClick={scrollToTop}>Docs</Link>
                    <Link to="/signup" onClick={scrollToTop}>Get Started</Link>
                </div>

                <div className="footer-nav-col">
                    <h4>Solutions</h4>
                    <a href="#scale" onClick={(e) => handleSectionNav(e, 'scale')}>Asset Tracking</a>
                    <a href="#scale" onClick={(e) => handleSectionNav(e, 'scale')}>Maintenance</a>
                    <Link to="/docs" onClick={scrollToTop}>Integrations</Link>
                    <a href="#field" onClick={(e) => handleSectionNav(e, 'field')}>Field Tech</a>
                    <Link to="/cases" onClick={scrollToTop}>Data Centers</Link>
                </div>

                <div className="footer-nav-col">
                    <h4>Resources</h4>
                    <Link to="/cases" onClick={scrollToTop}>Case Studies</Link>
                    <Link to="/cases" onClick={scrollToTop}>Blog</Link>
                    <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
                    <Link to="/sandbox" onClick={scrollToTop}>Status</Link>
                    <Link to="/docs" onClick={scrollToTop}>Changelog</Link>
                </div>

                <div className="footer-nav-col">
                    <h4>Company</h4>
                    <a href="#about" onClick={(e) => handleSectionNav(e, 'about')}>About</a>
                    <a href="#contact" onClick={(e) => handleSectionNav(e, 'contact')}>Contact</a>
                    <a href="#contact" onClick={(e) => handleSectionNav(e, 'contact')}>Careers</a>
                    <a href="#contact" onClick={(e) => handleSectionNav(e, 'contact')}>Partners</a>
                    <Link to="/cases" onClick={scrollToTop}>Press</Link>
                </div>

                <div className="footer-nav-col">
                    <h4>Legal</h4>
                    <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
                    <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of Service</a>
                    <a href="#cookies" onClick={(e) => e.preventDefault()}>Cookies Settings</a>
                    <Link to="/docs" onClick={scrollToTop}>Licenses</Link>
                    <a href="#scale" onClick={(e) => handleSectionNav(e, 'scale')}>Security</a>
                </div>
            </div>

            <hr className="footer-divider" />

            {/* Bottom Legal & Socials */}
            <div className="footer-bottom">
                <div className="footer-bottom-links">
                    <span>© 2025 NodeSphere. All rights reserved.</span>
                    <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
                    <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of Service</a>
                    <a href="#cookies" onClick={(e) => e.preventDefault()}>Cookies Settings</a>
                </div>

                <div className="footer-socials">
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                        <img src={instagram} alt="Instagram" />
                    </a>
                    <a href="https://x.com" target="_blank" rel="noopener noreferrer">
                        <img src={x} alt="X" />
                    </a>
                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                        <img src={linkedin} alt="LinkedIn" />
                    </a>
                    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer">
                        <img src={youtube} alt="YouTube" />
                    </a>
                </div>
            </div>
        </footer>
    );
}