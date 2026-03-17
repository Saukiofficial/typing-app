import React, { useState, useEffect, useRef } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import axios from 'axios';

// ⚠️ Taruh karakter1.webp dan karakter2.webp di folder /public/images/
const CHAR_PLAYER   = '/img/karakter1.webp'; // Biru  = Anda
const CHAR_OPPONENT = '/img/karakter2.webp'; // Merah = Lawan

export default function MatchRoom({ matchId, targetText }) {
    const { auth } = usePage().props;

    const [input, setInput]           = useState('');
    const [startTime, setStartTime]   = useState(null);
    const [myProgress, setMyProgress] = useState(0);
    const [myWpm, setMyWpm]           = useState(0);
    const [myAccuracy, setMyAccuracy] = useState(100);
    const [isFinished, setIsFinished] = useState(false);

    const [opponentProgress, setOpponentProgress] = useState(0);
    const [opponentWpm, setOpponentWpm]           = useState(0);
    const [opponentName, setOpponentName]         = useState('Menunggu Lawan...');

    const [isConnected, setIsConnected] = useState(false);
    const [myBoost, setMyBoost]         = useState(false);
    const [oppBoost, setOppBoost]       = useState(false);

    const inputRef      = useRef(null);
    const inputStateRef = useRef('');
    const startTimeRef  = useRef(null);
    const prevWpmRef    = useRef(0);
    const prevOppWpmRef = useRef(0);

    useEffect(() => { inputStateRef.current = input; }, [input]);
    useEffect(() => { startTimeRef.current = startTime; }, [startTime]);

    // Boost flash when WPM increases significantly
    useEffect(() => {
        if (myWpm > prevWpmRef.current + 5) {
            setMyBoost(true);
            setTimeout(() => setMyBoost(false), 600);
        }
        prevWpmRef.current = myWpm;
    }, [myWpm]);

    useEffect(() => {
        if (opponentWpm > prevOppWpmRef.current + 5) {
            setOppBoost(true);
            setTimeout(() => setOppBoost(false), 600);
        }
        prevOppWpmRef.current = opponentWpm;
    }, [opponentWpm]);

    useEffect(() => {
        const channel = window.Echo.join(`match.${matchId}`);
        channel
            .here((users) => {
                setIsConnected(true);
                const opp = users.find(u => u.id !== auth.user.id);
                if (opp) setOpponentName(opp.name);
            })
            .joining((user) => {
                if (user.id !== auth.user.id) setOpponentName(user.name);
            })
            .leaving((user) => {
                if (user.id !== auth.user.id) setOpponentName('Lawan Terputus');
            })
            .listen('.typing.progress', (e) => {
                if (e.userId !== auth.user.id) {
                    setOpponentProgress(e.progressPercentage);
                    setOpponentWpm(e.wpm);
                }
            })
            .listen('.match.finished', (e) => {
                if (e.winnerId !== auth.user.id) handleSuddenDeath();
            });
        return () => window.Echo.leave(`match.${matchId}`);
    }, [matchId, auth.user.id]);

    const handleSuddenDeath = () => {
        setIsFinished(true);
        const typedValue = inputStateRef.current;
        let correctChars = 0;
        for (let i = 0; i < typedValue.length; i++) {
            if (typedValue[i] === targetText[i]) correctChars++;
        }
        const finalAccuracy = typedValue.length > 0 ? Math.round((correctChars / typedValue.length) * 100) : 100;
        let finalWpm = 0;
        if (startTimeRef.current) {
            const t = (Date.now() - startTimeRef.current) / 60000;
            if (t > 0) finalWpm = Math.round((correctChars / 5) / t);
        }
        saveFinalResult(finalWpm, finalAccuracy);
    };

    const handleTyping = (e) => {
        if (isFinished) return;
        const typedValue = e.target.value;
        if (!startTime && typedValue.length > 0) setStartTime(Date.now());
        setInput(typedValue);

        let correctChars = 0;
        for (let i = 0; i < typedValue.length; i++) {
            if (typedValue[i] === targetText[i]) correctChars++;
        }

        const acc = typedValue.length > 0 ? Math.round((correctChars / typedValue.length) * 100) : 100;
        setMyAccuracy(acc);

        let wpm = 0;
        if (startTime) {
            const t = (Date.now() - startTime) / 60000;
            if (t > 0) wpm = Math.round((correctChars / 5) / t);
        }
        setMyWpm(wpm);

        const prog = Math.min(100, Math.round((typedValue.length / targetText.length) * 100));
        setMyProgress(prog);
        sendProgressToBackend(wpm, prog);

        if (typedValue === targetText) {
            setIsFinished(true);
            saveFinalResult(wpm, acc);
        }
    };

    const sendProgressToBackend = async (wpm, progress) => {
        try {
            await axios.post('/match/progress', { match_id: matchId, wpm, progress_percent: progress });
        } catch (e) { console.error(e); }
    };

    const saveFinalResult = async (finalWpm, finalAccuracy) => {
        try {
            await axios.post('/match/result', { match_id: matchId, wpm: finalWpm, accuracy: finalAccuracy });
            router.visit(`/match/${matchId}/result`);
        } catch (e) { console.error(e); }
    };

    const renderText = () => {
        return targetText.split('').map((char, i) => {
            let cls = 'rc-char';
            if (i < input.length) {
                cls += input[i] === char ? ' rc-char--ok' : ' rc-char--err';
            } else if (i === input.length) {
                cls += ' rc-char--cursor';
            }
            return <span key={i} className={cls}>{char}</span>;
        });
    };

    // Position: 0–88% of track width (leave room for character sprite)
    const playerX   = Math.min(myProgress, 100) * 0.88;
    const opponentX = Math.min(opponentProgress, 100) * 0.88;

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Arena Pertandingan" />

            <style>{`
                .rc-page { padding: 28px 16px 56px; position: relative; z-index: 1; }
                .rc-wrap { max-width: 880px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }

                /* Panel */
                .rc-panel {
                    background: var(--bg-card);
                    border: 1px solid var(--border-dim);
                    border-radius: 2px;
                    position: relative;
                    overflow: hidden;
                    padding: 24px 24px 20px;
                }
                .rc-panel::before {
                    content: '';
                    position: absolute; top: 0; left: 0; right: 0; height: 1px;
                    background: linear-gradient(90deg, transparent, var(--accent-cyan) 30%, var(--accent-bright) 50%, var(--accent-cyan) 70%, transparent);
                    box-shadow: 0 0 10px var(--accent-cyan);
                }
                .rc-panel::after {
                    content: '';
                    position: absolute; top: 0; right: 0;
                    border-style: solid; border-width: 0 22px 22px 0;
                    border-color: transparent var(--bg-base) transparent transparent;
                }

                /* HUD */
                .rc-hud {
                    display: flex; align-items: center; justify-content: space-between;
                    margin-bottom: 20px; padding-bottom: 16px;
                    border-bottom: 1px solid var(--border-dim); position: relative;
                }
                .rc-hud::after {
                    content: '';
                    position: absolute; bottom: -1px; left: 0;
                    width: 40%; height: 1px;
                    background: linear-gradient(90deg, var(--accent-cyan), transparent);
                }
                .rc-title {
                    font-family: var(--font-display);
                    font-size: 18px; font-weight: 900; letter-spacing: 0.2em;
                    text-transform: uppercase; color: var(--text-primary);
                    text-shadow: var(--glow-sm);
                    display: flex; align-items: center; gap: 8px;
                }
                .rc-title-id { color: var(--accent-cyan); text-shadow: var(--glow-md); }
                .rc-bracket  { color: var(--accent-cyan); opacity: 0.4; }

                .rc-signal {
                    display: inline-flex; align-items: center; gap: 7px;
                    padding: 4px 12px; border-radius: 2px;
                    font-family: var(--font-display); font-size: 8px; font-weight: 700;
                    letter-spacing: 0.25em; text-transform: uppercase; border: 1px solid;
                }
                .rc-signal--ok  { background: rgba(0,212,255,0.06); border-color: rgba(0,212,255,0.3); color: var(--accent-cyan); }
                .rc-signal--off { background: rgba(255,50,50,0.06);  border-color: rgba(255,50,50,0.3);  color: #ff5555; }
                .rc-signal-dot {
                    width: 6px; height: 6px; border-radius: 50%;
                    flex-shrink: 0; animation: rc-blink 1.4s ease-in-out infinite;
                }
                .rc-signal--ok  .rc-signal-dot { background: var(--accent-cyan); box-shadow: 0 0 6px var(--accent-cyan); }
                .rc-signal--off .rc-signal-dot { background: #ff5555; box-shadow: 0 0 6px #ff5555; }

                @keyframes rc-blink { 0%,100%{opacity:1} 50%{opacity:.2} }

                /* ─ RACE TRACK ─ */
                .rc-track-section {
                    background: #020c18;
                    border: 1px solid var(--border-dim); border-radius: 2px;
                    padding: 12px 14px 14px; position: relative; overflow: hidden;
                }
                .rc-track-section::before {
                    content: '';
                    position: absolute; inset: 0;
                    background-image:
                        linear-gradient(rgba(0,212,255,0.035) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0,212,255,0.035) 1px, transparent 1px);
                    background-size: 40px 40px;
                    animation: rc-grid 5s linear infinite;
                    pointer-events: none;
                }
                @keyframes rc-grid {
                    from { background-position: 0 0; }
                    to   { background-position: 40px 40px; }
                }
                .rc-track-label {
                    font-family: var(--font-display); font-size: 8px; font-weight: 700;
                    letter-spacing: 0.3em; text-transform: uppercase;
                    color: var(--text-dim); margin-bottom: 10px; position: relative; z-index: 1;
                }

                /* Lane */
                .rc-lane {
                    position: relative; height: 112px; margin-bottom: 10px;
                }
                .rc-lane:last-child { margin-bottom: 0; }

                .rc-lane-road {
                    position: absolute; inset: 0;
                    border-radius: 2px; border: 1px solid; overflow: hidden;
                }
                .rc-lane-road--blue {
                    background: linear-gradient(180deg, rgba(0,102,255,0.07), rgba(0,20,60,0.6));
                    border-color: rgba(0,212,255,0.15);
                }
                .rc-lane-road--red {
                    background: linear-gradient(180deg, rgba(200,40,0,0.09), rgba(60,5,0,0.6));
                    border-color: rgba(255,80,30,0.15);
                }

                /* Dashed centre */
                .rc-dashes {
                    position: absolute; top: 50%; left: 0; right: 0;
                    height: 1px; transform: translateY(-50%);
                    background: repeating-linear-gradient(
                        90deg, transparent 0, transparent 16px,
                        rgba(255,255,255,0.05) 16px, rgba(255,255,255,0.05) 32px
                    );
                }

                /* Finish */
                .rc-finish {
                    position: absolute; right: 0; top: 0; bottom: 0; width: 20px;
                    background: repeating-linear-gradient(
                        180deg,
                        rgba(255,255,255,0.1) 0px, rgba(255,255,255,0.1) 10px,
                        transparent 10px, transparent 20px
                    );
                    border-left: 1px solid rgba(255,255,255,0.08); z-index: 2;
                    display: flex; align-items: center; justify-content: center;
                }

                /* Milestones */
                .rc-mile {
                    position: absolute; top: 0; bottom: 0; width: 1px;
                    background: rgba(255,255,255,0.06);
                    display: flex; align-items: flex-end; padding-bottom: 4px; justify-content: center;
                }
                .rc-mile span {
                    font-family: var(--font-display); font-size: 7px;
                    color: rgba(255,255,255,0.15); letter-spacing: 0.08em;
                }

                /* Lane info overlay */
                .rc-lane-info {
                    position: absolute; left: 8px; top: 7px;
                    display: flex; align-items: center; gap: 6px; z-index: 5;
                    pointer-events: none;
                }
                .rc-lane-dot { width: 6px; height: 6px; border-radius: 50%; animation: rc-blink 2s ease-in-out infinite; }
                .rc-lane-dot--blue { background: var(--accent-cyan); box-shadow: 0 0 6px var(--accent-cyan); }
                .rc-lane-dot--red  { background: #ff6b35; box-shadow: 0 0 6px #ff6b35; }
                .rc-lane-name {
                    font-family: var(--font-display); font-size: 8px; font-weight: 700;
                    letter-spacing: 0.18em; text-transform: uppercase;
                }
                .rc-lane-name--blue { color: var(--accent-cyan); text-shadow: var(--glow-sm); }
                .rc-lane-name--red  { color: #ff8040; }

                .rc-pct {
                    position: absolute; right: 26px; bottom: 6px;
                    font-family: var(--font-display); font-size: 8px; font-weight: 700;
                    letter-spacing: 0.12em; z-index: 5; pointer-events: none;
                }
                .rc-pct--blue { color: rgba(0,212,255,0.4); }
                .rc-pct--red  { color: rgba(255,107,53,0.4); }

                /* ── Character racer ── */
                .rc-racer {
                    position: absolute;
                    top: 50%; transform: translateY(-52%);
                    transition: left 0.38s cubic-bezier(0.25, 1, 0.5, 1);
                    z-index: 10;
                    display: flex; flex-direction: column; align-items: center;
                    pointer-events: none;
                }

                /* Speed trail */
                .rc-trail {
                    position: absolute; right: 100%; top: 50%; transform: translateY(-50%);
                    width: 70px; height: 22px;
                    filter: blur(5px); pointer-events: none;
                }
                .rc-racer--blue .rc-trail { background: linear-gradient(270deg, rgba(0,190,255,0.45), transparent); }
                .rc-racer--red  .rc-trail { background: linear-gradient(270deg, rgba(255,80,20,0.45), transparent); }

                /* Image box — transparent, gambar sudah removebg */
                .rc-img-box {
                    width: 116px; height: 82px;
                    background: transparent;
                    position: relative;
                    display: flex; align-items: center; justify-content: center;
                }
                .rc-img {
                    width: 116px; height: 82px;
                    object-fit: contain;
                    display: block;
                    filter: drop-shadow(0 0 8px rgba(0,180,255,0.4));
                }
                .rc-racer--red .rc-img {
                    filter: drop-shadow(0 0 8px rgba(255,80,20,0.5));
                }

                /* Boost flash */
                .rc-racer--boost .rc-img-box::before {
                    content: '';
                    position: absolute; inset: -6px; border-radius: 6px; z-index: 2;
                    animation: rc-boost 0.55s ease-out forwards;
                }
                .rc-racer--blue.rc-racer--boost .rc-img-box::before {
                    background: radial-gradient(ellipse, rgba(0,212,255,0.6), transparent 70%);
                }
                .rc-racer--red.rc-racer--boost .rc-img-box::before {
                    background: radial-gradient(ellipse, rgba(255,90,20,0.6), transparent 70%);
                }
                @keyframes rc-boost {
                    0%   { opacity: 1; transform: scale(1); }
                    100% { opacity: 0; transform: scale(1.7); }
                }

                /* WPM badge */
                .rc-wpm {
                    position: absolute; bottom: calc(100% + 3px); left: 50%;
                    transform: translateX(-50%);
                    font-family: var(--font-display); font-size: 9px; font-weight: 900;
                    letter-spacing: 0.1em; white-space: nowrap;
                    padding: 2px 7px; border-radius: 2px; border: 1px solid;
                }
                .rc-racer--blue .rc-wpm {
                    background: rgba(0,212,255,0.1); border-color: rgba(0,212,255,0.35); color: var(--accent-cyan);
                }
                .rc-racer--red .rc-wpm {
                    background: rgba(255,80,30,0.1); border-color: rgba(255,80,30,0.35); color: #ff8040;
                }

                /* Stats bar */
                .rc-stats-row {
                    display: flex; justify-content: space-between; align-items: center;
                    padding: 10px 0 0; margin-top: 10px;
                    border-top: 1px solid var(--border-dim);
                }
                .rc-stat-grp { display: flex; gap: 8px; align-items: center; }
                .rc-stat {
                    display: flex; align-items: center; gap: 5px;
                    padding: 4px 10px; border-radius: 2px; border: 1px solid;
                    font-family: var(--font-display); font-size: 9px; font-weight: 700;
                    letter-spacing: 0.12em; text-transform: uppercase;
                }
                .rc-stat--cyan { background: rgba(0,212,255,0.05); border-color: rgba(0,212,255,0.2); color: var(--accent-cyan); }
                .rc-stat--dim  { background: rgba(255,255,255,0.03); border-color: var(--border-dim); color: var(--text-muted); }
                .rc-stat--red  { background: rgba(255,80,30,0.06); border-color: rgba(255,80,30,0.22); color: #ff8040; }
                .rc-stat-val   { font-size: 11px; font-weight: 900; }
                .rc-vs {
                    font-family: var(--font-display); font-size: 8px;
                    letter-spacing: 0.3em; color: var(--text-dim); text-transform: uppercase;
                }

                /* Typing panel */
                .rc-typing-panel {
                    background: var(--bg-card); border: 1px solid var(--border-dim);
                    border-radius: 2px; position: relative; overflow: hidden;
                    padding: 22px 22px 18px;
                }
                .rc-typing-panel::before {
                    content: '';
                    position: absolute; top: 0; left: 0; right: 0; height: 1px;
                    background: linear-gradient(90deg, transparent, var(--accent-blue) 30%, var(--accent-cyan) 50%, var(--accent-blue) 70%, transparent);
                }
                .rc-typing-panel::after {
                    content: '';
                    position: absolute; top: 0; right: 0;
                    border-style: solid; border-width: 0 22px 22px 0;
                    border-color: transparent var(--bg-base) transparent transparent;
                }
                .rc-zone-lbl {
                    font-family: var(--font-display); font-size: 8px; font-weight: 700;
                    letter-spacing: 0.35em; text-transform: uppercase; color: var(--text-dim);
                    margin-bottom: 14px; display: flex; align-items: center; gap: 8px;
                }
                .rc-zone-lbl::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, var(--border-dim), transparent); }
                .rc-text-render { line-height: 2; letter-spacing: 0.04em; user-select: none; pointer-events: none; margin-bottom: 16px; word-break: break-all; }
                .rc-char       { font-family: var(--font-body); font-size: 17px; font-weight: 400; color: var(--text-dim); }
                .rc-char--ok   { color: var(--accent-cyan); text-shadow: 0 0 6px rgba(0,212,255,0.4); }
                .rc-char--err  { color: #ff4444; background: rgba(255,50,50,0.1); border-radius: 2px; }
                .rc-char--cursor { background: rgba(0,212,255,0.18); border-left: 2px solid var(--accent-cyan); animation: rc-cur 0.8s steps(1) infinite; }
                @keyframes rc-cur { 0%,100%{background:rgba(0,212,255,0.18)} 50%{background:rgba(0,212,255,0.04)} }
                .rc-divider { height: 1px; background: linear-gradient(90deg, transparent, var(--border-dim), transparent); margin: 14px 0; }
                .rc-input-wrap { position: relative; }
                .rc-input-tag {
                    position: absolute; top: -9px; left: 14px; padding: 0 8px;
                    background: var(--bg-card);
                    font-family: var(--font-display); font-size: 8px; font-weight: 700;
                    letter-spacing: 0.3em; text-transform: uppercase;
                    color: var(--accent-cyan); border: 1px solid var(--border-dim); z-index: 1;
                }
                .rc-textarea {
                    width: 100%; height: 104px; padding: 14px 16px;
                    font-family: var(--font-body); font-size: 16px;
                    background: rgba(0,212,255,0.03); border: 1px solid var(--border-dim);
                    border-radius: 2px; color: var(--text-primary); resize: none; outline: none;
                    box-sizing: border-box; transition: border-color .2s, box-shadow .2s; letter-spacing: 0.04em;
                }
                .rc-textarea::placeholder {
                    font-family: var(--font-display); font-size: 9px;
                    letter-spacing: 0.22em; text-transform: uppercase; color: var(--text-dim);
                }
                .rc-textarea:focus { border-color: var(--accent-cyan); box-shadow: 0 0 0 3px rgba(0,212,255,0.07), 0 0 20px rgba(0,212,255,0.1); }
                .rc-textarea:disabled { opacity: .35; cursor: not-allowed; }

                /* Finished */
                .rc-done {
                    display: flex; align-items: center; gap: 10px; margin-bottom: 14px;
                    padding: 9px 14px; border-radius: 2px;
                    background: rgba(0,212,255,0.05); border: 1px solid rgba(0,212,255,0.25);
                    font-family: var(--font-display); font-size: 9px; font-weight: 700;
                    letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent-cyan);
                    animation: rc-blink 1s ease-in-out infinite;
                }
            `}</style>

            <div className="rc-page">
                <div className="rc-wrap">

                    {/* ─ Main panel ─ */}
                    <div className="rc-panel">

                        {/* HUD */}
                        <div className="rc-hud">
                            <div className="rc-title">
                                <span className="rc-bracket">[</span>
                                ARENA&nbsp;<span className="rc-title-id">#{matchId}</span>
                                <span className="rc-bracket">]</span>
                            </div>
                            <div className={`rc-signal ${isConnected ? 'rc-signal--ok' : 'rc-signal--off'}`}>
                                <span className="rc-signal-dot" />
                                {isConnected ? 'SIGNAL OK' : 'CONNECTING'}
                            </div>
                        </div>

                        {isFinished && (
                            <div className="rc-done">
                                <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--accent-cyan)', boxShadow:'0 0 6px var(--accent-cyan)', flexShrink:0, display:'inline-block' }} />
                                MATCH SELESAI — MEMPROSES HASIL...
                            </div>
                        )}

                        {/* ═ RACE TRACK ═ */}
                        <div className="rc-track-section">
                            <div className="rc-track-label">// RACE TRACK — REALTIME</div>

                            {/* Opponent lane */}
                            <div className="rc-lane">
                                <div className="rc-lane-road rc-lane-road--red">
                                    <div className="rc-dashes" />
                                    {[25,50,75].map(m => (
                                        <div key={m} className="rc-mile" style={{ left: `${m * 0.88}%` }}>
                                            <span>{m}</span>
                                        </div>
                                    ))}
                                    <div className="rc-finish">🏁</div>
                                    <div className="rc-lane-info">
                                        <span className="rc-lane-dot rc-lane-dot--red" />
                                        <span className="rc-lane-name rc-lane-name--red">LAWAN // {opponentName}</span>
                                    </div>
                                    <span className="rc-pct rc-pct--red">{opponentProgress}%</span>
                                </div>

                                <div
                                    className={`rc-racer rc-racer--red${oppBoost ? ' rc-racer--boost' : ''}`}
                                    style={{ left: `${opponentX}%` }}
                                >
                                    <div className="rc-trail" />
                                    <div className="rc-wpm">{opponentWpm} WPM</div>
                                    <div className="rc-img-box">
                                        <img src={CHAR_OPPONENT} alt="Lawan" className="rc-img" />
                                    </div>
                                </div>
                            </div>

                            {/* Player lane */}
                            <div className="rc-lane">
                                <div className="rc-lane-road rc-lane-road--blue">
                                    <div className="rc-dashes" />
                                    {[25,50,75].map(m => (
                                        <div key={m} className="rc-mile" style={{ left: `${m * 0.88}%` }}>
                                            <span>{m}</span>
                                        </div>
                                    ))}
                                    <div className="rc-finish">🏁</div>
                                    <div className="rc-lane-info">
                                        <span className="rc-lane-dot rc-lane-dot--blue" />
                                        <span className="rc-lane-name rc-lane-name--blue">ANDA // {auth.user.name}</span>
                                    </div>
                                    <span className="rc-pct rc-pct--blue">{myProgress}%</span>
                                </div>

                                <div
                                    className={`rc-racer rc-racer--blue${myBoost ? ' rc-racer--boost' : ''}`}
                                    style={{ left: `${playerX}%` }}
                                >
                                    <div className="rc-trail" />
                                    <div className="rc-wpm">{myWpm} WPM</div>
                                    <div className="rc-img-box">
                                        <img src={CHAR_PLAYER} alt="Anda" className="rc-img" />
                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* Stats */}
                        <div className="rc-stats-row">
                            <div className="rc-stat-grp">
                                <div className="rc-stat rc-stat--red">
                                    <span>WPM</span><span className="rc-stat-val">{opponentWpm}</span>
                                </div>
                            </div>
                            <span className="rc-vs">VS</span>
                            <div className="rc-stat-grp">
                                <div className="rc-stat rc-stat--dim">
                                    <span>ACC</span><span className="rc-stat-val">{myAccuracy}%</span>
                                </div>
                                <div className="rc-stat rc-stat--cyan">
                                    <span>WPM</span><span className="rc-stat-val">{myWpm}</span>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* ─ Typing panel ─ */}
                    <div className="rc-typing-panel">
                        <div className="rc-zone-lbl">Target Text</div>
                        <div className="rc-text-render">{renderText()}</div>
                        <div className="rc-divider" />
                        <div className="rc-input-wrap">
                            <span className="rc-input-tag">INPUT TERMINAL</span>
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={handleTyping}
                                disabled={isFinished}
                                autoFocus
                                className="rc-textarea"
                                placeholder={isFinished ? '// MATCH SELESAI' : '// MULAI MENGETIK DI SINI...'}
                            />
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}