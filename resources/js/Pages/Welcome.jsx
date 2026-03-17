import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';

// --- INLINE STYLES (karena tidak ada akses ke file CSS terpisah) ---
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:wght@300;400;600;700&display=swap');

  :root {
    --blue: #00c8ff;
    --blue-dark: #0066ff;
    --blue-glow: rgba(0, 200, 255, 0.5);
    --red: #ff2a2a;
    --red-dark: #cc0000;
    --red-glow: rgba(255, 42, 42, 0.5);
    --gold: #ffd700;
    --bg-dark: #03010a;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: var(--bg-dark);
    font-family: 'Exo 2', sans-serif;
    overflow-x: hidden;
  }

  .arena-bg {
    position: fixed;
    inset: 0;
    background-image: url('/img/1vs1.webp');
    background-size: cover;
    background-position: center top;
    background-repeat: no-repeat;
    z-index: 0;
  }

  .arena-overlay {
    position: fixed;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(3,1,10,0.35) 0%,
      rgba(3,1,10,0.15) 35%,
      rgba(3,1,10,0.60) 65%,
      rgba(3,1,10,0.98) 100%
    );
    z-index: 1;
  }

  /* Scanline texture */
  .scanlines {
    position: fixed;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    background: repeating-linear-gradient(
      to bottom,
      transparent,
      transparent 2px,
      rgba(0,0,0,0.04) 2px,
      rgba(0,0,0,0.04) 4px
    );
  }

  /* ---- NAVBAR ---- */
  .navbar {
    position: fixed;
    top: 0;
    width: 100%;
    padding: 20px 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 50;
    border-bottom: 1px solid rgba(0,200,255,0.1);
    background: linear-gradient(to bottom, rgba(3,1,10,0.8), transparent);
    backdrop-filter: blur(4px);
  }

  .logo {
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: 1.2rem;
    letter-spacing: 0.15em;
    color: white;
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
  }

  .logo-badge {
    background: linear-gradient(135deg, var(--blue-dark), var(--blue));
    padding: 4px 10px;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    font-size: 0.9rem;
    box-shadow: 0 0 12px var(--blue-glow);
  }

  .nav-link {
    font-family: 'Orbitron', monospace;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: rgba(255,255,255,0.6);
    text-decoration: none;
    border: 1px solid rgba(255,255,255,0.15);
    padding: 8px 18px;
    clip-path: polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%);
    transition: all 0.3s;
  }
  .nav-link:hover {
    color: white;
    border-color: var(--blue);
    box-shadow: 0 0 10px var(--blue-glow);
    background: rgba(0,200,255,0.08);
  }

  /* ---- MAIN ---- */
  .main {
    position: relative;
    z-index: 10;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    padding-bottom: 100px;
    padding-top: 120px;
  }

  .hero-content {
    text-align: center;
    max-width: 860px;
    padding: 0 24px;
  }

  /* VS Badge */
  .vs-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
    font-family: 'Orbitron', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.25em;
    color: var(--gold);
    border: 1px solid rgba(255,215,0,0.3);
    padding: 6px 20px;
    background: rgba(255,215,0,0.06);
    clip-path: polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%);
    animation: pulse-badge 2s ease-in-out infinite;
  }

  @keyframes pulse-badge {
    0%, 100% { box-shadow: 0 0 6px rgba(255,215,0,0.2); }
    50% { box-shadow: 0 0 18px rgba(255,215,0,0.5); }
  }

  .badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--gold);
    box-shadow: 0 0 6px var(--gold);
    animation: blink 1s step-end infinite;
  }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

  /* Title */
  .title {
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: clamp(2rem, 6vw, 4rem);
    color: white;
    line-height: 1.1;
    margin-bottom: 8px;
    text-shadow: 0 0 40px rgba(255,255,255,0.3);
    letter-spacing: 0.05em;
  }

  .title-highlight {
    display: block;
    font-size: clamp(2.5rem, 8vw, 5.5rem);
    background: linear-gradient(90deg, var(--blue) 0%, #ffffff 40%, var(--red) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 0 20px rgba(0,200,255,0.4));
    letter-spacing: 0.08em;
    margin-top: 4px;
  }

  /* Divider */
  .title-divider {
    display: flex;
    align-items: center;
    gap: 16px;
    justify-content: center;
    margin: 20px 0;
  }
  .divider-line-blue {
    flex: 1;
    height: 2px;
    background: linear-gradient(to left, var(--blue), transparent);
    max-width: 200px;
    box-shadow: 0 0 8px var(--blue-glow);
  }
  .divider-line-red {
    flex: 1;
    height: 2px;
    background: linear-gradient(to right, var(--red), transparent);
    max-width: 200px;
    box-shadow: 0 0 8px var(--red-glow);
  }
  .divider-icon {
    font-size: 1.2rem;
    animation: spin-slow 4s linear infinite;
  }
  @keyframes spin-slow { to { transform: rotate(360deg); } }

  .subtitle {
    font-family: 'Exo 2', sans-serif;
    font-size: clamp(0.9rem, 2vw, 1.1rem);
    color: rgba(200,210,255,0.7);
    margin-bottom: 40px;
    line-height: 1.6;
    max-width: 560px;
    margin-left: auto;
    margin-right: auto;
  }

  /* Stats row */
  .stats-row {
    display: flex;
    justify-content: center;
    gap: 32px;
    margin-bottom: 40px;
    flex-wrap: wrap;
  }
  .stat-item {
    text-align: center;
  }
  .stat-number {
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: 1.6rem;
    color: white;
    display: block;
  }
  .stat-label {
    font-size: 0.72rem;
    letter-spacing: 0.15em;
    color: rgba(255,255,255,0.4);
    text-transform: uppercase;
  }
  .stat-blue .stat-number { color: var(--blue); text-shadow: 0 0 12px var(--blue-glow); }
  .stat-red .stat-number { color: var(--red); text-shadow: 0 0 12px var(--red-glow); }
  .stat-gold .stat-number { color: var(--gold); text-shadow: 0 0 12px rgba(255,215,0,0.5); }

  /* CTA Buttons */
  .btn-group {
    display: flex;
    gap: 16px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .btn-fight {
    font-family: 'Orbitron', monospace;
    font-weight: 700;
    font-size: 0.85rem;
    letter-spacing: 0.12em;
    color: white;
    background: linear-gradient(135deg, var(--blue-dark) 0%, var(--blue) 100%);
    border: none;
    padding: 16px 40px;
    clip-path: polygon(14px 0%, 100% 0%, calc(100% - 14px) 100%, 0% 100%);
    cursor: pointer;
    transition: all 0.25s;
    box-shadow: 0 0 24px var(--blue-glow), inset 0 1px 0 rgba(255,255,255,0.2);
    position: relative;
    overflow: hidden;
  }
  .btn-fight::before {
    content: '';
    position: absolute;
    top: -100%;
    left: -100%;
    width: 300%;
    height: 300%;
    background: linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.15) 50%, transparent 70%);
    transition: all 0.5s;
  }
  .btn-fight:hover::before { top: 100%; left: 100%; }
  .btn-fight:hover {
    transform: translateY(-3px) scale(1.04);
    box-shadow: 0 0 40px var(--blue-glow), 0 8px 24px rgba(0,100,255,0.4);
  }
  .btn-fight:active { transform: scale(0.97); }

  .btn-leaderboard {
    font-family: 'Orbitron', monospace;
    font-weight: 700;
    font-size: 0.85rem;
    letter-spacing: 0.12em;
    color: var(--gold);
    background: transparent;
    border: 2px solid rgba(255,215,0,0.4);
    padding: 14px 36px;
    clip-path: polygon(14px 0%, 100% 0%, calc(100% - 14px) 100%, 0% 100%);
    text-decoration: none;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.25s;
  }
  .btn-leaderboard:hover {
    border-color: var(--gold);
    background: rgba(255,215,0,0.08);
    box-shadow: 0 0 24px rgba(255,215,0,0.3);
    transform: translateY(-3px);
  }

  /* ---- MODAL ---- */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.85);
    backdrop-filter: blur(6px);
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: fadeIn 0.2s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .modal-box {
    position: relative;
    width: 100%;
    max-width: 460px;
    background: linear-gradient(145deg, #0a0520 0%, #080418 100%);
    border: 1px solid rgba(0,200,255,0.25);
    padding: 40px 36px;
    animation: slideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    box-shadow: 0 0 60px rgba(0,200,255,0.15), 0 0 120px rgba(255,42,42,0.08), inset 0 1px 0 rgba(255,255,255,0.06);
    clip-path: polygon(20px 0%, 100% 0%, calc(100% - 20px) 100%, 0% 100%);
  }
  @keyframes slideUp { from { opacity:0; transform:translateY(30px) scale(0.95); } to { opacity:1; transform:translateY(0) scale(1); } }

  /* Corner decorations */
  .modal-box::before, .modal-box::after {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
  }
  .modal-box::before {
    top: 0; left: 0;
    border-top: 2px solid var(--blue);
    border-left: 2px solid var(--blue);
    box-shadow: -4px -4px 8px var(--blue-glow);
  }
  .modal-box::after {
    bottom: 0; right: 0;
    border-bottom: 2px solid var(--red);
    border-right: 2px solid var(--red);
    box-shadow: 4px 4px 8px var(--red-glow);
  }

  .modal-close {
    position: absolute;
    top: 14px;
    right: 24px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.4);
    cursor: pointer;
    font-size: 1.2rem;
    transition: color 0.2s;
    font-family: 'Orbitron', monospace;
  }
  .modal-close:hover { color: var(--red); }

  .modal-header {
    text-align: center;
    margin-bottom: 32px;
  }

  .modal-title {
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: 1.4rem;
    letter-spacing: 0.12em;
    color: white;
    margin-bottom: 6px;
  }

  .modal-title span { color: var(--blue); }

  .modal-sub {
    font-size: 0.82rem;
    color: rgba(200,210,255,0.5);
    letter-spacing: 0.05em;
  }

  /* Form */
  .form-group { margin-bottom: 20px; }

  .form-label {
    display: block;
    font-family: 'Orbitron', monospace;
    font-size: 0.68rem;
    letter-spacing: 0.18em;
    color: var(--blue);
    margin-bottom: 8px;
    text-transform: uppercase;
  }

  .form-input {
    width: 100%;
    background: rgba(0,0,0,0.5);
    border: 1px solid rgba(0,200,255,0.2);
    color: white;
    padding: 14px 18px;
    font-family: 'Exo 2', sans-serif;
    font-size: 1rem;
    transition: all 0.3s;
    outline: none;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
  }
  .form-input::placeholder { color: rgba(255,255,255,0.2); }
  .form-input:focus {
    border-color: var(--blue);
    box-shadow: 0 0 16px var(--blue-glow);
    background: rgba(0,200,255,0.05);
  }

  .form-input-code {
    text-align: center;
    font-family: 'Orbitron', monospace;
    font-size: 1.6rem;
    font-weight: 700;
    letter-spacing: 0.4em;
    color: var(--blue);
  }

  .error-box {
    background: rgba(255,42,42,0.1);
    border: 1px solid rgba(255,42,42,0.4);
    color: #ff6b6b;
    padding: 12px 18px;
    font-size: 0.82rem;
    text-align: center;
    margin-bottom: 16px;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
  }

  .btn-submit {
    width: 100%;
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: 0.9rem;
    letter-spacing: 0.2em;
    color: white;
    background: linear-gradient(135deg, var(--blue-dark), var(--blue));
    border: none;
    padding: 18px;
    cursor: pointer;
    transition: all 0.25s;
    clip-path: polygon(14px 0%, 100% 0%, calc(100% - 14px) 100%, 0% 100%);
    box-shadow: 0 0 20px var(--blue-glow);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 8px;
  }
  .btn-submit:hover:not(:disabled) {
    box-shadow: 0 0 40px var(--blue-glow), 0 6px 20px rgba(0,100,255,0.4);
    transform: translateY(-2px);
  }
  .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

  /* Spinner */
  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner {
    width: 20px; height: 20px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  /* Footer */
  .footer {
    position: fixed;
    bottom: 0;
    width: 100%;
    text-align: center;
    padding: 16px;
    font-family: 'Orbitron', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.2em;
    color: rgba(255,255,255,0.2);
    z-index: 10;
    border-top: 1px solid rgba(255,255,255,0.05);
  }

  /* Responsive */
  @media (max-width: 600px) {
    .navbar { padding: 16px 20px; }
    .modal-box { padding: 32px 24px; }
    .stats-row { gap: 20px; }
  }
`;

export default function Welcome({ canLogin }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [roomCode, setRoomCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [ticker, setTicker] = useState(0);

    // Animating match count for visual flair
    useEffect(() => {
        const interval = setInterval(() => {
            setTicker(prev => prev < 1247 ? prev + Math.ceil(Math.random() * 7) : 1247);
        }, 20);
        return () => clearInterval(interval);
    }, []);

    const handleJoin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await axios.post('/matchmaking/guest-join', {
                name: name,
                room_code: roomCode
            });
            router.visit(`/room/${response.data.match_id}`);
        } catch (err) {
            if (err.response && err.response.data) {
                setError(err.response.data.message || 'Terjadi kesalahan saat bergabung.');
            } else {
                setError('Gagal terhubung ke server.');
            }
            setLoading(false);
        }
    };

    return (
        <>
            <Head title="Kyysolutions Typing Competition" />
            <style dangerouslySetInnerHTML={{ __html: styles }} />

            {/* Background */}
            <div className="arena-bg" />
            <div className="arena-overlay" />
            <div className="scanlines" />

            {/* Navbar */}
            <nav className="navbar">
                <div className="logo">
                    <img
                        src="/img/logo.png"
                        alt="Kyysolutions Logo"
                        style={{ height: '44px', width: 'auto', filter: 'drop-shadow(0 0 8px rgba(0,200,255,0.5))' }}
                    />
                    KYY SOLUTIONS
                </div>
                {canLogin && (
                    <a href={route('login')} className="nav-link">
                        ADMIN LOGIN →
                    </a>
                )}
            </nav>

            {/* Main Hero */}
            <main className="main">
                <div className="hero-content">
                    {/* Live Badge */}
                    <div className="vs-badge">
                        <span className="badge-dot" />
                        LIVE ARENA · REAL-TIME BATTLE
                    </div>

                    {/* Title */}
                    <h1 className="title">
                        TYPING COMPETITION
                        <span className="title-highlight">1 VS 1</span>
                    </h1>

                    {/* Divider */}
                    <div className="title-divider">
                        <div className="divider-line-blue" />
                        <span className="divider-icon">⚡</span>
                        <div className="divider-line-red" />
                    </div>

                    <p className="subtitle">
                        Uji kecepatan dan akurasi mengetikmu secara real-time melawan lawan terbaikmu.
                        Buktikan siapa yang paling cepat di arena kompetisi eksklusif Kyysolutions!
                    </p>

                    {/* Stats */}
                    <div className="stats-row">
                        <div className="stat-item stat-blue">
                            <span className="stat-number">{ticker.toLocaleString()}</span>
                            <span className="stat-label">Total Matches</span>
                        </div>
                        <div className="stat-item stat-gold">
                            <span className="stat-number">WPM</span>
                            <span className="stat-label">Metric Utama</span>
                        </div>
                        <div className="stat-item stat-red">
                            <span className="stat-number">1v1</span>
                            <span className="stat-label">Format Arena</span>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="btn-group">
                        <button className="btn-fight" onClick={() => setIsModalOpen(true)}>
                            ⚡ MASUK ARENA
                        </button>
                        <Link href="/leaderboard" className="btn-leaderboard">
                            🏆 LEADERBOARD
                        </Link>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="footer">
                © {new Date().getFullYear()} KYYSOLUTIONS TEAM · ALL RIGHTS RESERVED
            </footer>

            {/* Modal */}
            {isModalOpen && (
                <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget && !loading) setIsModalOpen(false); }}>
                    <div className="modal-box">
                        <button
                            className="modal-close"
                            onClick={() => !loading && setIsModalOpen(false)}
                            disabled={loading}
                        >
                            ✕
                        </button>

                        <div className="modal-header">
                            <h2 className="modal-title">
                                MASUK <span>ARENA</span>
                            </h2>
                            <p className="modal-sub">[ IDENTIFIKASI PESERTA · INPUT KODE ROOM ]</p>
                        </div>

                        <form onSubmit={handleJoin}>
                            <div className="form-group">
                                <label className="form-label">▸ Nama Peserta</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Masukkan nama Anda..."
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">▸ Kode Room (6 Digit)</label>
                                <input
                                    type="text"
                                    className="form-input form-input-code"
                                    value={roomCode}
                                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                                    placeholder="──────"
                                    maxLength={6}
                                    required
                                />
                            </div>

                            {error && <div className="error-box">⚠ {error}</div>}

                            <button
                                type="submit"
                                className="btn-submit"
                                disabled={loading || roomCode.length < 6 || name.trim().length < 2}
                            >
                                {loading ? (
                                    <div className="spinner" />
                                ) : (
                                    <>⚡ MULAI PERTANDINGAN</>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}