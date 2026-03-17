import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-screen" style={{ background: 'var(--bg-base)', fontFamily: 'var(--font-body)' }}>

            {/* === GLOBAL STYLES === */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Exo+2:wght@300;400;500;600&display=swap');

                :root {
                    --bg-base:       #020b18;
                    --bg-nav:        #030f1f;
                    --bg-header:     #041428;
                    --bg-card:       #061a30;
                    --border-dim:    #0d2d4a;
                    --border-glow:   #00aaff;
                    --accent-cyan:   #00d4ff;
                    --accent-blue:   #0066ff;
                    --accent-bright: #40e0ff;
                    --text-primary:  #e0f4ff;
                    --text-muted:    #4a8fa8;
                    --text-dim:      #1e4a66;
                    --font-display:  'Orbitron', monospace;
                    --font-body:     'Exo 2', sans-serif;
                    --glow-sm:       0 0 8px rgba(0,212,255,0.4);
                    --glow-md:       0 0 20px rgba(0,212,255,0.3), 0 0 40px rgba(0,102,255,0.15);
                    --glow-lg:       0 0 40px rgba(0,212,255,0.4), 0 0 80px rgba(0,102,255,0.2);
                }

                /* ── Scanline overlay ── */
                .min-h-screen::before {
                    content: '';
                    position: fixed;
                    inset: 0;
                    background: repeating-linear-gradient(
                        0deg,
                        transparent,
                        transparent 2px,
                        rgba(0,212,255,0.015) 2px,
                        rgba(0,212,255,0.015) 4px
                    );
                    pointer-events: none;
                    z-index: 0;
                }

                /* ── Nav bar ── */
                .robo-nav {
                    position: relative;
                    background: var(--bg-nav);
                    border-bottom: 1px solid var(--border-dim);
                    box-shadow: 0 1px 0 var(--border-glow), var(--glow-md);
                    z-index: 50;
                }

                .robo-nav::before {
                    content: '';
                    position: absolute;
                    bottom: -1px;
                    left: 0;
                    right: 0;
                    height: 1px;
                    background: linear-gradient(90deg,
                        transparent 0%,
                        var(--accent-cyan) 20%,
                        var(--accent-bright) 50%,
                        var(--accent-cyan) 80%,
                        transparent 100%
                    );
                    animation: scanline-x 4s ease-in-out infinite;
                }

                @keyframes scanline-x {
                    0%, 100% { opacity: 0.6; transform: scaleX(0.7); }
                    50%       { opacity: 1;   transform: scaleX(1); }
                }

                /* ── Logo zone ── */
                .logo-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .logo-hex {
                    width: 38px;
                    height: 38px;
                    background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
                    clip-path: polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: var(--glow-sm), inset 0 0 10px rgba(255,255,255,0.1);
                    animation: hex-pulse 3s ease-in-out infinite;
                }

                @keyframes hex-pulse {
                    0%, 100% { box-shadow: var(--glow-sm), inset 0 0 10px rgba(255,255,255,0.1); }
                    50%       { box-shadow: var(--glow-md), inset 0 0 15px rgba(255,255,255,0.2); }
                }

                .logo-text {
                    font-family: var(--font-display);
                    font-size: 13px;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                    text-transform: uppercase;
                }

                .logo-sub {
                    font-family: var(--font-display);
                    font-size: 8px;
                    letter-spacing: 0.4em;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    line-height: 1;
                }

                /* ── Nav links ── */
                .robo-navlink {
                    position: relative;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 0 4px;
                    font-family: var(--font-display);
                    font-size: 10px;
                    font-weight: 600;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                    color: var(--text-muted);
                    text-decoration: none;
                    transition: color 0.2s;
                    border-bottom: 2px solid transparent;
                    height: 64px;
                }

                .robo-navlink:hover {
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                }

                .robo-navlink.active {
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                    border-bottom-color: var(--accent-cyan);
                }

                .robo-navlink.active::after {
                    content: '';
                    position: absolute;
                    bottom: -2px;
                    left: 0; right: 0;
                    height: 2px;
                    background: var(--accent-cyan);
                    box-shadow: var(--glow-sm);
                }

                /* ── User dropdown trigger ── */
                .robo-user-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 6px 14px;
                    background: rgba(0,212,255,0.05);
                    border: 1px solid var(--border-dim);
                    border-radius: 4px;
                    font-family: var(--font-display);
                    font-size: 10px;
                    font-weight: 600;
                    letter-spacing: 0.15em;
                    text-transform: uppercase;
                    color: var(--text-primary);
                    cursor: pointer;
                    transition: all 0.2s;
                    position: relative;
                    overflow: hidden;
                }

                .robo-user-btn::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent);
                    transform: translateX(-100%);
                    transition: transform 0.4s;
                }

                .robo-user-btn:hover {
                    border-color: var(--accent-cyan);
                    color: var(--accent-cyan);
                    box-shadow: var(--glow-sm);
                }

                .robo-user-btn:hover::before {
                    transform: translateX(100%);
                }

                .user-avatar {
                    width: 26px;
                    height: 26px;
                    background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
                    border-radius: 3px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-family: var(--font-display);
                    font-size: 10px;
                    font-weight: 700;
                    color: #fff;
                    flex-shrink: 0;
                }

                /* ── Header ── */
                .robo-header {
                    background: var(--bg-header);
                    border-bottom: 1px solid var(--border-dim);
                    position: relative;
                    overflow: hidden;
                    z-index: 10;
                }

                .robo-header::before {
                    content: '';
                    position: absolute;
                    left: 0; top: 0; bottom: 0;
                    width: 3px;
                    background: linear-gradient(180deg, var(--accent-cyan), var(--accent-blue));
                    box-shadow: var(--glow-sm);
                }

                .robo-header::after {
                    content: '';
                    position: absolute;
                    right: 0; top: 0; bottom: 0;
                    width: 200px;
                    background: linear-gradient(90deg, transparent, rgba(0,102,255,0.06));
                }

                .header-content {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .header-bracket {
                    font-family: var(--font-display);
                    font-size: 18px;
                    color: var(--accent-cyan);
                    opacity: 0.4;
                    line-height: 1;
                }

                /* ── Corner brackets on header text ── */
                .robo-title {
                    font-family: var(--font-display);
                    font-size: 14px;
                    font-weight: 700;
                    letter-spacing: 0.15em;
                    text-transform: uppercase;
                    color: var(--text-primary);
                    text-shadow: var(--glow-sm);
                }

                /* ── Mobile menu ── */
                .robo-mobile-menu {
                    background: var(--bg-nav);
                    border-top: 1px solid var(--border-dim);
                }

                .robo-mobile-menu-link {
                    display: block;
                    padding: 10px 16px;
                    font-family: var(--font-display);
                    font-size: 10px;
                    font-weight: 600;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                    color: var(--text-muted);
                    text-decoration: none;
                    border-left: 2px solid transparent;
                    transition: all 0.2s;
                }

                .robo-mobile-menu-link:hover,
                .robo-mobile-menu-link.active {
                    color: var(--accent-cyan);
                    border-left-color: var(--accent-cyan);
                    background: rgba(0,212,255,0.04);
                    text-shadow: var(--glow-sm);
                }

                /* ── Mobile menu user info ── */
                .robo-mobile-user {
                    border-top: 1px solid var(--border-dim);
                    padding: 16px;
                    background: rgba(0,212,255,0.02);
                }

                .robo-mobile-user-name {
                    font-family: var(--font-display);
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                }

                .robo-mobile-user-email {
                    font-family: var(--font-body);
                    font-size: 11px;
                    color: var(--text-muted);
                    margin-top: 2px;
                }

                /* ── Hamburger button ── */
                .robo-hamburger {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 8px;
                    border: 1px solid var(--border-dim);
                    border-radius: 4px;
                    background: transparent;
                    color: var(--text-muted);
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .robo-hamburger:hover {
                    border-color: var(--accent-cyan);
                    color: var(--accent-cyan);
                    box-shadow: var(--glow-sm);
                }

                /* ── Dropdown overrides ── */
                .robo-dropdown-icon {
                    color: var(--text-muted);
                    transition: color 0.2s;
                    margin-left: 4px;
                }
                .robo-user-btn:hover .robo-dropdown-icon {
                    color: var(--accent-cyan);
                }

                /* ── Status indicator ── */
                .status-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background: var(--accent-cyan);
                    box-shadow: 0 0 6px var(--accent-cyan);
                    animation: blink 2s ease-in-out infinite;
                    flex-shrink: 0;
                }

                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50%       { opacity: 0.3; }
                }

                /* ── Grid lines background decoration ── */
                .robo-grid-bg {
                    position: fixed;
                    inset: 0;
                    background-image:
                        linear-gradient(rgba(0,102,255,0.03) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0,102,255,0.03) 1px, transparent 1px);
                    background-size: 48px 48px;
                    pointer-events: none;
                    z-index: 0;
                }

                main {
                    position: relative;
                    z-index: 1;
                }
            `}</style>

            {/* Grid background */}
            <div className="robo-grid-bg" aria-hidden="true" />

            {/* ═══════════════ NAV BAR ═══════════════ */}
            <nav className="robo-nav">
                <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>

                        {/* Left: Logo + Nav Links */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>

                            {/* Logo */}
                            <Link href="/" style={{ textDecoration: 'none' }}>
                                <div className="logo-wrapper">
                                    <div className="logo-hex">
                                        <ApplicationLogo style={{ width: '18px', height: '18px', fill: '#fff', filter: 'brightness(2)' }} />
                                    </div>
                                    <div>
                                        <div className="logo-text">SysCore</div>
                                        <div className="logo-sub">v2.0 // online</div>
                                    </div>
                                </div>
                            </Link>

                            {/* Desktop nav links */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }} className="hidden sm:flex">
                                <NavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                    className={`robo-navlink ${route().current('dashboard') ? 'active' : ''}`}
                                    style={{ fontFamily: 'var(--font-display)', fontSize: '10px', letterSpacing: '0.18em' }}
                                >
                                    <span className="status-dot" />
                                    Dashboard
                                </NavLink>
                            </div>
                        </div>

                        {/* Right: User Dropdown (Desktop) */}
                        <div className="hidden sm:flex" style={{ alignItems: 'center' }}>
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <span>
                                        <button type="button" className="robo-user-btn">
                                            <div className="user-avatar">
                                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            {user.name}
                                            <svg
                                                className="robo-dropdown-icon"
                                                style={{ width: '14px', height: '14px' }}
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                                fill="currentColor"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        </button>
                                    </span>
                                </Dropdown.Trigger>

                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')}>
                                        Profile
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                    >
                                        Log Out
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>

                        {/* Hamburger (Mobile) */}
                        <div className="sm:hidden">
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown((prev) => !prev)
                                }
                                className="robo-hamburger"
                            >
                                <svg style={{ width: '20px', height: '20px' }} stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                    <path
                                        style={{ display: !showingNavigationDropdown ? 'block' : 'none' }}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        style={{ display: showingNavigationDropdown ? 'block' : 'none' }}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                    </div>
                </div>

                {/* ── Mobile Dropdown Menu ── */}
                {showingNavigationDropdown && (
                    <div className="robo-mobile-menu sm:hidden">
                        <div style={{ padding: '8px 0 12px' }}>
                            <ResponsiveNavLink
                                href={route('dashboard')}
                                active={route().current('dashboard')}
                                className={`robo-mobile-menu-link ${route().current('dashboard') ? 'active' : ''}`}
                            >
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    <span className="status-dot" />
                                    Dashboard
                                </span>
                            </ResponsiveNavLink>
                        </div>

                        <div className="robo-mobile-user">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                <div className="user-avatar" style={{ width: '36px', height: '36px', fontSize: '13px', borderRadius: '4px' }}>
                                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <div className="robo-mobile-user-name">{user.name}</div>
                                    <div className="robo-mobile-user-email">{user.email}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                <ResponsiveNavLink
                                    href={route('profile.edit')}
                                    className="robo-mobile-menu-link"
                                >
                                    Profile
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    method="post"
                                    href={route('logout')}
                                    as="button"
                                    className="robo-mobile-menu-link"
                                >
                                    Log Out
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {/* ═══════════════ PAGE HEADER ═══════════════ */}
            {header && (
                <header className="robo-header">
                    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '20px 24px' }}>
                        <div className="header-content">
                            <span className="header-bracket">[</span>
                            <div className="robo-title">{header}</div>
                            <span className="header-bracket">]</span>
                        </div>
                    </div>
                </header>
            )}

            {/* ═══════════════ MAIN CONTENT ═══════════════ */}
            <main>{children}</main>
        </div>
    );
}