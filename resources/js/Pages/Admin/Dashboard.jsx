import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AdminDashboard({ auth, matches, texts }) {
    const [activeTab, setActiveTab] = useState('rooms');

    const { 
        data: roomData, 
        setData: setRoomData, 
        post: postRoom, 
        processing: roomProcessing 
    } = useForm({
        text_id: texts.length > 0 ? texts[0].id : ''
    });

    const { 
        data: textData, 
        setData: setTextData, 
        post: postText, 
        processing: textProcessing,
        reset: resetTextForm,
        errors: textErrors
    } = useForm({
        content: '',
        difficulty: 'easy'
    });

    const createRoom = (e) => {
        e.preventDefault();
        postRoom('/admin/generate-room', {
            preserveScroll: true,
            onSuccess: () => alert('Room berhasil dibuat!')
        });
    };

    const createText = (e) => {
        e.preventDefault();
        postText('/admin/texts', {
            preserveScroll: true,
            onSuccess: () => {
                alert('Soal teks berhasil ditambahkan!');
                resetTextForm();
                if (texts.length === 0) {
                    setRoomData('text_id', '');
                }
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Admin Dashboard // Control Panel"
        >
            <Head title="Admin Dashboard" />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Exo+2:wght@300;400;500;600&display=swap');

                :root {
                    --bg-base:       #020b18;
                    --bg-card:       #061a30;
                    --bg-card-hover: #071e36;
                    --bg-input:      #040e1c;
                    --border-dim:    #0d2d4a;
                    --border-glow:   #00aaff;
                    --accent-cyan:   #00d4ff;
                    --accent-blue:   #0066ff;
                    --accent-bright: #40e0ff;
                    --accent-green:  #00ff9d;
                    --accent-yellow: #ffd60a;
                    --accent-red:    #ff3b5c;
                    --text-primary:  #e0f4ff;
                    --text-muted:    #4a8fa8;
                    --text-dim:      #1e4a66;
                    --font-display:  'Orbitron', monospace;
                    --font-body:     'Exo 2', sans-serif;
                    --glow-sm:       0 0 8px rgba(0,212,255,0.4);
                    --glow-md:       0 0 20px rgba(0,212,255,0.3), 0 0 40px rgba(0,102,255,0.15);
                    --glow-green:    0 0 8px rgba(0,255,157,0.5);
                    --glow-red:      0 0 8px rgba(255,59,92,0.5);
                }

                /* ─── Page wrapper ─── */
                .dash-wrap {
                    max-width: 1280px;
                    margin: 0 auto;
                    padding: 32px 24px 64px;
                    font-family: var(--font-body);
                }

                /* ─── Stats row ─── */
                .stats-row {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 16px;
                    margin-bottom: 32px;
                }
                @media(max-width:640px){ .stats-row{ grid-template-columns:1fr; } }

                .stat-card {
                    background: var(--bg-card);
                    border: 1px solid var(--border-dim);
                    border-radius: 6px;
                    padding: 20px 24px;
                    position: relative;
                    overflow: hidden;
                    transition: border-color 0.2s, box-shadow 0.2s;
                }
                .stat-card::before {
                    content: '';
                    position: absolute;
                    top: 0; left: 0; right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, var(--accent-cyan), transparent);
                    opacity: 0.4;
                }
                .stat-card:hover {
                    border-color: var(--border-glow);
                    box-shadow: var(--glow-sm);
                }
                .stat-label {
                    font-family: var(--font-display);
                    font-size: 8px;
                    letter-spacing: 0.3em;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    margin-bottom: 8px;
                }
                .stat-value {
                    font-family: var(--font-display);
                    font-size: 28px;
                    font-weight: 700;
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                    line-height: 1;
                }
                .stat-sub {
                    font-family: var(--font-body);
                    font-size: 11px;
                    color: var(--text-muted);
                    margin-top: 6px;
                }

                /* ─── Tab header ─── */
                .tab-header {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    margin-bottom: 24px;
                    padding-bottom: 0;
                }
                @media(min-width:768px){
                    .tab-header { flex-direction: row; justify-content: space-between; align-items: flex-end; }
                }

                .tab-heading {
                    font-family: var(--font-display);
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: var(--text-muted);
                }

                .tab-row {
                    display: flex;
                    gap: 6px;
                }

                .tab-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 20px;
                    background: transparent;
                    border: 1px solid var(--border-dim);
                    border-radius: 4px;
                    font-family: var(--font-display);
                    font-size: 9px;
                    font-weight: 600;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: var(--text-muted);
                    cursor: pointer;
                    transition: all 0.2s;
                    position: relative;
                    overflow: hidden;
                }
                .tab-btn::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent);
                    transform: translateX(-100%);
                    transition: transform 0.4s;
                }
                .tab-btn:hover {
                    border-color: var(--accent-cyan);
                    color: var(--accent-cyan);
                }
                .tab-btn:hover::before { transform: translateX(100%); }

                .tab-btn.active {
                    background: rgba(0,212,255,0.08);
                    border-color: var(--accent-cyan);
                    color: var(--accent-cyan);
                    box-shadow: var(--glow-sm), inset 0 0 12px rgba(0,212,255,0.05);
                }
                .tab-dot {
                    width: 5px; height: 5px;
                    border-radius: 50%;
                    background: var(--accent-cyan);
                    box-shadow: 0 0 6px var(--accent-cyan);
                    animation: blink 2s ease-in-out infinite;
                    flex-shrink: 0;
                }
                .tab-btn:not(.active) .tab-dot {
                    background: var(--text-dim);
                    box-shadow: none;
                    animation: none;
                }
                @keyframes blink {
                    0%,100%{ opacity:1; } 50%{ opacity:0.25; }
                }

                /* ─── Divider line ─── */
                .robo-divider {
                    height: 1px;
                    background: linear-gradient(90deg, var(--accent-cyan) 0%, var(--accent-blue) 40%, transparent 100%);
                    margin-bottom: 24px;
                    opacity: 0.3;
                }

                /* ─── Panel card ─── */
                .panel {
                    background: var(--bg-card);
                    border: 1px solid var(--border-dim);
                    border-radius: 6px;
                    overflow: hidden;
                    position: relative;
                }
                .panel::before {
                    content: '';
                    position: absolute;
                    top: 0; left: 0; right: 0;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, var(--accent-cyan), transparent);
                    opacity: 0.3;
                }

                .panel-header {
                    padding: 14px 20px;
                    border-bottom: 1px solid var(--border-dim);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: rgba(0,0,0,0.2);
                }
                .panel-title {
                    font-family: var(--font-display);
                    font-size: 9px;
                    font-weight: 600;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .panel-title::before {
                    content: '//';
                    color: var(--text-dim);
                    font-weight: 400;
                }

                /* ─── Generate room section ─── */
                .generate-wrap {
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                    padding: 24px;
                }
                @media(min-width:768px){
                    .generate-wrap { flex-direction: row; justify-content: space-between; align-items: center; }
                }

                .generate-desc-title {
                    font-family: var(--font-display);
                    font-size: 12px;
                    font-weight: 700;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                    color: var(--text-primary);
                    margin-bottom: 6px;
                }
                .generate-desc-sub {
                    font-family: var(--font-body);
                    font-size: 12px;
                    color: var(--text-muted);
                }

                .generate-form {
                    display: flex;
                    gap: 12px;
                    align-items: flex-end;
                    width: 100%;
                }
                @media(min-width:768px){ .generate-form { width: auto; } }

                /* ─── Inputs / select / textarea ─── */
                .robo-label {
                    display: block;
                    font-family: var(--font-display);
                    font-size: 7px;
                    font-weight: 600;
                    letter-spacing: 0.3em;
                    text-transform: uppercase;
                    color: var(--text-muted);
                    margin-bottom: 6px;
                }

                .robo-select,
                .robo-textarea {
                    background: var(--bg-input);
                    border: 1px solid var(--border-dim);
                    border-radius: 4px;
                    color: var(--text-primary);
                    font-family: var(--font-body);
                    font-size: 13px;
                    padding: 8px 12px;
                    width: 100%;
                    transition: border-color 0.2s, box-shadow 0.2s;
                    outline: none;
                    -webkit-appearance: none;
                }
                .robo-select:focus,
                .robo-textarea:focus {
                    border-color: var(--accent-cyan);
                    box-shadow: var(--glow-sm);
                }
                .robo-select:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                }
                .robo-textarea {
                    resize: vertical;
                    min-height: 120px;
                    line-height: 1.6;
                }
                .robo-textarea.error {
                    border-color: var(--accent-red);
                    box-shadow: var(--glow-red);
                }
                .robo-select option {
                    background: #040e1c;
                    color: var(--text-primary);
                }

                /* ─── Buttons ─── */
                .btn-primary {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 22px;
                    background: linear-gradient(135deg, var(--accent-blue), var(--accent-cyan));
                    border: none;
                    border-radius: 4px;
                    font-family: var(--font-display);
                    font-size: 9px;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: #fff;
                    cursor: pointer;
                    white-space: nowrap;
                    transition: all 0.2s;
                    box-shadow: var(--glow-sm);
                }
                .btn-primary:hover {
                    box-shadow: var(--glow-md);
                    transform: translateY(-1px);
                }
                .btn-primary:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                    transform: none;
                }

                .btn-success {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 22px;
                    background: transparent;
                    border: 1px solid var(--accent-green);
                    border-radius: 4px;
                    font-family: var(--font-display);
                    font-size: 9px;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: var(--accent-green);
                    cursor: pointer;
                    width: 100%;
                    justify-content: center;
                    transition: all 0.2s;
                    box-shadow: var(--glow-green);
                }
                .btn-success:hover {
                    background: rgba(0,255,157,0.08);
                    box-shadow: 0 0 20px rgba(0,255,157,0.3);
                }
                .btn-success:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                }

                /* ─── Table ─── */
                .robo-table { width: 100%; border-collapse: collapse; }
                .robo-table thead tr {
                    background: rgba(0,0,0,0.3);
                    border-bottom: 1px solid var(--border-dim);
                }
                .robo-table th {
                    padding: 12px 20px;
                    text-align: left;
                    font-family: var(--font-display);
                    font-size: 7.5px;
                    font-weight: 600;
                    letter-spacing: 0.25em;
                    text-transform: uppercase;
                    color: var(--text-muted);
                }
                .robo-table tbody tr {
                    border-bottom: 1px solid var(--border-dim);
                    transition: background 0.15s;
                }
                .robo-table tbody tr:last-child { border-bottom: none; }
                .robo-table tbody tr:hover { background: rgba(0,212,255,0.03); }
                .robo-table td {
                    padding: 14px 20px;
                    font-family: var(--font-body);
                    font-size: 13px;
                    color: var(--text-muted);
                    white-space: nowrap;
                }

                .room-code {
                    font-family: var(--font-display);
                    font-size: 16px;
                    font-weight: 700;
                    color: var(--accent-cyan);
                    text-shadow: var(--glow-sm);
                    letter-spacing: 0.1em;
                }

                /* ─── Status badges ─── */
                .badge {
                    display: inline-block;
                    padding: 3px 10px;
                    border-radius: 3px;
                    font-family: var(--font-display);
                    font-size: 7px;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    border: 1px solid;
                }
                .badge-waiting {
                    background: rgba(255,214,10,0.1);
                    border-color: rgba(255,214,10,0.4);
                    color: #ffd60a;
                }
                .badge-finished {
                    background: rgba(0,255,157,0.08);
                    border-color: rgba(0,255,157,0.4);
                    color: var(--accent-green);
                }
                .badge-playing {
                    background: rgba(0,212,255,0.08);
                    border-color: rgba(0,212,255,0.4);
                    color: var(--accent-cyan);
                }
                .badge-easy {
                    background: rgba(0,255,157,0.08);
                    border-color: rgba(0,255,157,0.3);
                    color: var(--accent-green);
                }
                .badge-medium {
                    background: rgba(255,214,10,0.08);
                    border-color: rgba(255,214,10,0.3);
                    color: #ffd60a;
                }
                .badge-hard {
                    background: rgba(255,59,92,0.08);
                    border-color: rgba(255,59,92,0.3);
                    color: var(--accent-red);
                }

                .winner-name {
                    color: var(--accent-green);
                    font-weight: 600;
                    text-shadow: var(--glow-green);
                }

                /* ─── Empty state ─── */
                .empty-state {
                    padding: 48px 24px;
                    text-align: center;
                }
                .empty-icon {
                    font-family: var(--font-display);
                    font-size: 11px;
                    letter-spacing: 0.3em;
                    color: var(--text-dim);
                    text-transform: uppercase;
                    margin-bottom: 8px;
                }
                .empty-text {
                    font-family: var(--font-body);
                    font-size: 13px;
                    color: var(--text-muted);
                }

                /* ─── Bank soal grid ─── */
                .bank-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 20px;
                }
                @media(min-width:1024px){
                    .bank-grid { grid-template-columns: 1fr 2fr; align-items: start; }
                }

                .form-sticky {
                    position: sticky;
                    top: 24px;
                }

                .form-group { margin-bottom: 18px; }

                .char-count {
                    font-family: var(--font-display);
                    font-size: 9px;
                    letter-spacing: 0.15em;
                    color: var(--text-muted);
                    text-align: right;
                    margin-top: 6px;
                }

                .error-text {
                    font-family: var(--font-body);
                    font-size: 11px;
                    color: var(--accent-red);
                    margin-top: 4px;
                }

                /* ─── Soal item ─── */
                .soal-item {
                    padding: 16px 20px;
                    border-bottom: 1px solid var(--border-dim);
                    transition: background 0.15s;
                }
                .soal-item:last-child { border-bottom: none; }
                .soal-item:hover { background: rgba(0,212,255,0.02); }

                .soal-meta {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 10px;
                }
                .soal-id {
                    font-family: var(--font-display);
                    font-size: 8px;
                    letter-spacing: 0.2em;
                    color: var(--text-dim);
                }
                .soal-content {
                    font-family: var(--font-body);
                    font-size: 13px;
                    color: #8ab8cc;
                    line-height: 1.7;
                    font-style: italic;
                }
                .soal-footer {
                    margin-top: 10px;
                    text-align: right;
                    font-family: var(--font-display);
                    font-size: 8px;
                    letter-spacing: 0.15em;
                    color: var(--text-dim);
                }

                /* ─── Count badge ─── */
                .count-badge {
                    padding: 3px 10px;
                    background: rgba(0,212,255,0.06);
                    border: 1px solid var(--border-dim);
                    border-radius: 3px;
                    font-family: var(--font-display);
                    font-size: 8px;
                    letter-spacing: 0.2em;
                    color: var(--text-muted);
                }

                /* ─── Overflow wrapper for table ─── */
                .table-scroll { overflow-x: auto; }
            `}</style>

            <div className="dash-wrap">

                {/* ═══ STATS ROW ═══ */}
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-label">Total Room</div>
                        <div className="stat-value">{matches.length.toString().padStart(2,'0')}</div>
                        <div className="stat-sub">Arena terdaftar</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Bank Soal</div>
                        <div className="stat-value">{texts.length.toString().padStart(2,'0')}</div>
                        <div className="stat-sub">Teks tersedia</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Selesai</div>
                        <div className="stat-value">
                            {matches.filter(m => m.status === 'finished').length.toString().padStart(2,'0')}
                        </div>
                        <div className="stat-sub">Match finished</div>
                    </div>
                </div>

                {/* ═══ TAB HEADER ═══ */}
                <div className="tab-header">
                    <div className="tab-heading">// Select Module</div>
                    <div className="tab-row">
                        <button
                            onClick={() => setActiveTab('rooms')}
                            className={`tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
                        >
                            <span className="tab-dot" />
                            Kelola Room
                        </button>
                        <button
                            onClick={() => setActiveTab('texts')}
                            className={`tab-btn ${activeTab === 'texts' ? 'active' : ''}`}
                        >
                            <span className="tab-dot" />
                            Bank Soal
                        </button>
                    </div>
                </div>
                <div className="robo-divider" />

                {/* ═══════════════════════════════════════
                    TAB: KELOLA ROOM
                ═══════════════════════════════════════ */}
                {activeTab === 'rooms' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Panel Generate Room */}
                        <div className="panel">
                            <div className="panel-header">
                                <span className="panel-title">Buat Arena Baru</span>
                            </div>
                            <div className="generate-wrap">
                                <div>
                                    <div className="generate-desc-title">Generate Room Code</div>
                                    <div className="generate-desc-sub">Pilih soal dan hasilkan kode 6 digit untuk peserta.</div>
                                </div>

                                <form onSubmit={createRoom} className="generate-form">
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <label className="robo-label">Pilih Soal Teks</label>
                                        <select
                                            value={roomData.text_id}
                                            onChange={e => setRoomData('text_id', e.target.value)}
                                            className="robo-select"
                                            required
                                            disabled={texts.length === 0}
                                        >
                                            {texts.length === 0 && <option value="">-- Belum ada soal --</option>}
                                            {texts.map(t => (
                                                <option key={t.id} value={t.id}>
                                                    [{t.difficulty.toUpperCase()}] {t.content.substring(0, 30)}...
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={roomProcessing || texts.length === 0}
                                        className="btn-primary"
                                    >
                                        + Generate
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Panel Tabel Room */}
                        <div className="panel">
                            <div className="panel-header">
                                <span className="panel-title">Riwayat &amp; Room Aktif</span>
                                <span className="count-badge">{matches.length} Records</span>
                            </div>
                            <div className="table-scroll">
                                <table className="robo-table">
                                    <thead>
                                        <tr>
                                            <th>Kode Room</th>
                                            <th>Status</th>
                                            <th>Pemain 1</th>
                                            <th>Pemain 2</th>
                                            <th>Pemenang</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {matches.map(m => (
                                            <tr key={m.id}>
                                                <td>
                                                    <span className="room-code">{m.room_code || 'RANDOM'}</span>
                                                </td>
                                                <td>
                                                    <span className={`badge ${
                                                        m.status === 'waiting'  ? 'badge-waiting'  :
                                                        m.status === 'finished' ? 'badge-finished' : 'badge-playing'
                                                    }`}>
                                                        {m.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>{m.player1?.name || '—'}</td>
                                                <td>{m.player2?.name || '—'}</td>
                                                <td>
                                                    {m.winner?.name
                                                        ? <span className="winner-name">{m.winner.name}</span>
                                                        : '—'
                                                    }
                                                </td>
                                            </tr>
                                        ))}
                                        {matches.length === 0 && (
                                            <tr>
                                                <td colSpan="5">
                                                    <div className="empty-state">
                                                        <div className="empty-icon">[ NO DATA ]</div>
                                                        <div className="empty-text">Belum ada room yang dibuat.</div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════
                    TAB: BANK SOAL
                ═══════════════════════════════════════ */}
                {activeTab === 'texts' && (
                    <div className="bank-grid">

                        {/* Form Tambah Soal */}
                        <div className="form-sticky">
                            <div className="panel">
                                <div className="panel-header">
                                    <span className="panel-title">Buat Soal Baru</span>
                                </div>
                                <div style={{ padding: '20px' }}>
                                    <form onSubmit={createText}>
                                        <div className="form-group">
                                            <label className="robo-label">Tingkat Kesulitan</label>
                                            <select
                                                value={textData.difficulty}
                                                onChange={e => setTextData('difficulty', e.target.value)}
                                                className="robo-select"
                                            >
                                                <option value="easy">Easy (Mudah)</option>
                                                <option value="medium">Medium (Sedang)</option>
                                                <option value="hard">Hard (Sulit)</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="robo-label">Isi Teks</label>
                                            <textarea
                                                value={textData.content}
                                                onChange={e => setTextData('content', e.target.value)}
                                                rows="6"
                                                className={`robo-textarea ${textErrors.content ? 'error' : ''}`}
                                                placeholder="Masukkan paragraf yang harus diketik peserta..."
                                                required
                                            />
                                            {textErrors.content && (
                                                <p className="error-text">{textErrors.content}</p>
                                            )}
                                            <div className="char-count">
                                                {textData.content.length} chars &nbsp;•&nbsp; min. 20
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={textProcessing}
                                            className="btn-success"
                                        >
                                            {textProcessing ? '// Menyimpan...' : '+ Simpan Soal'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>

                        {/* Daftar Soal */}
                        <div className="panel">
                            <div className="panel-header">
                                <span className="panel-title">Daftar Bank Soal</span>
                                <span className="count-badge">{texts.length} Total</span>
                            </div>

                            <div>
                                {texts.map(t => (
                                    <div key={t.id} className="soal-item">
                                        <div className="soal-meta">
                                            <span className={`badge ${
                                                t.difficulty === 'easy'   ? 'badge-easy'   :
                                                t.difficulty === 'medium' ? 'badge-medium' : 'badge-hard'
                                            }`}>
                                                {t.difficulty}
                                            </span>
                                            <span className="soal-id">ID:{t.id}</span>
                                        </div>
                                        <p className="soal-content">"{t.content}"</p>
                                        <div className="soal-footer">
                                            {t.content.length} chars &nbsp;•&nbsp; ~{Math.round(t.content.length / 5)} kata
                                        </div>
                                    </div>
                                ))}

                                {texts.length === 0 && (
                                    <div className="empty-state">
                                        <div className="empty-icon">[ EMPTY ]</div>
                                        <div className="empty-text">Belum ada soal teks. Silakan buat soal pertama Anda.</div>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                )}

            </div>
        </AuthenticatedLayout>
    );
}