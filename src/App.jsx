import React, { useState, useEffect, useRef } from 'react';
import './index.css';
import { db, auth } from './firebase';
import { doc, setDoc, onSnapshot, collection, addDoc, query, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';

// ─── SVG Icons ────────────────────────────────────────────────
const IconClock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);
const IconGift = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" />
    <line x1="12" y1="22" x2="12" y2="7" />
    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
  </svg>
);
const IconUsers = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const IconTag = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);
const IconStar = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const IconShield = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
);
const IconEye = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
);

const IconEyeOff = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
);

// ─── Billiard Ball Logo with Eye Tracking ─────────────────────
function BilliardBallLogo({ isCoveringEyes }) {
  const ballRef = useRef(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!ballRef.current || isCoveringEyes) return;
      const rect = ballRef.current.getBoundingClientRect();
      const ballCenterX = rect.left + rect.width / 2;
      const ballCenterY = rect.top + rect.height / 2;

      const dx = e.clientX - ballCenterX;
      const dy = e.clientY - ballCenterY;
      const angle = Math.atan2(dy, dx);
      const distance = Math.min(Math.sqrt(dx * dx + dy * dy), 300);
      const ratio = distance / 300;
      const maxOffset = 4;

      setEyeOffset({
        x: Math.cos(angle) * maxOffset * ratio,
        y: Math.sin(angle) * maxOffset * ratio,
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [isCoveringEyes]);

  useEffect(() => {
    if (isCoveringEyes) setEyeOffset({ x: 0, y: 0 });
  }, [isCoveringEyes]);

  return (
    <div className="mascot-logo" ref={ballRef}>
      <div className={`mascot-ball ${isCoveringEyes ? 'covering-eyes' : ''}`}>
        <div className="mascot-face">
          <div className="mascot-eye">
            <div
              className="mascot-pupil"
              style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}
            />
          </div>
          <div className="mascot-eye">
            <div
              className="mascot-pupil"
              style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────
function LoginScreen({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLoginSuccess();
    } catch (err) {
      setError('Invalid email or password.');
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo-wrap">
          <BilliardBallLogo isCoveringEyes={isFocused && !showPassword} />
          <div className="login-brand">
            <h2>Billiard <span>Loyalty</span></h2>
            <p>Sign in to manage loyalty rewards</p>
          </div>
        </div>
        {error && <div className="login-error">{error}</div>}
        <form className="login-form" onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              required
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <IconEyeOff /> : <IconEye />}
            </button>
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
      <div className="developed-by">
        Developed by: Lloyd Joshua De Lara
      </div>
    </div>
  );
}

// ─── Wheel Canvas ─────────────────────────────────────────────
const COLORS = ['#1a5c35', '#22723f', '#2a8a4b', '#34a35a', '#3dbe6a', '#47db7b'];

function WheelCanvas({ players, rotation }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const r = W / 2;

    ctx.clearRect(0, 0, W, H);

    if (players.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#1a5c35';
      ctx.fill();
      return;
    }

    const sliceAngle = (Math.PI * 2) / players.length;

    players.forEach((player, i) => {
      const startAngle = i * sliceAngle - Math.PI / 2;
      const endAngle = startAngle + sliceAngle;

      // Slice background
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();

      // Divider lines
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + r * Math.cos(startAngle), cy + r * Math.sin(startAngle));
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Player name
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + sliceAngle / 2);
      const fontSize = players.length > 12 ? 10 : players.length > 8 ? 11 : 13;
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      ctx.fillStyle = '#d1fae5';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const maxWidth = r * 0.75;
      const name = player.length > 12 ? player.slice(0, 12) + '…' : player;
      ctx.fillText(name, r - 12, 0, maxWidth);
      ctx.restore();
    });
  }, [players]);

  return (
    <canvas
      ref={canvasRef}
      width={340}
      height={340}
      style={{ width: '100%', height: '100%', borderRadius: '50%' }}
    />
  );
}

// ─── App ──────────────────────────────────────────────────────
function App() {
  const [players, setPlayers] = useState([]);
  const [newPlayer, setNewPlayer] = useState('');

  const [prizes, setPrizes] = useState([]);
  const [newPrize, setNewPrize] = useState('');
  const [selectedPrize, setSelectedPrize] = useState('');

  const [history, setHistory] = useState([]);
  const [filterDate, setFilterDate] = useState('');

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  // ── Auth Listener ──
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthChecked(true);
    });
    return () => unsub();
  }, []);

  // ── Firestore real-time sync ──
  useEffect(() => {
    // Listen to players & prizes (stored in a single doc)
    const unsub1 = onSnapshot(doc(db, 'appData', 'lists'), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setPlayers(data.players || []);
        setPrizes(data.prizes || []);
      }
      setLoading(false);
    });

    // Listen to winner history (subcollection, ordered by timestamp)
    const historyQuery = query(collection(db, 'history'), orderBy('timestamp', 'desc'));
    const unsub2 = onSnapshot(historyQuery, (snap) => {
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setHistory(items);
    });

    return () => { unsub1(); unsub2(); };
  }, []);

  // Sync selectedPrize with prizes list
  useEffect(() => {
    if (prizes.length > 0 && !prizes.includes(selectedPrize)) {
      setSelectedPrize(prizes[0]);
    } else if (prizes.length === 0) {
      setSelectedPrize('');
    }
  }, [prizes]);

  // ── Helper: save players & prizes to Firestore ──
  const saveLists = (newPlayers, newPrizes) => {
    setDoc(doc(db, 'appData', 'lists'), { players: newPlayers, prizes: newPrizes });
  };

  const addPlayer = (e) => {
    e.preventDefault();
    const name = newPlayer.trim();
    if (name && !players.includes(name)) {
      const updated = [...players, name];
      saveLists(updated, prizes);
      setNewPlayer('');
    }
  };

  const removePlayer = (name) => {
    const updated = players.filter(x => x !== name);
    saveLists(updated, prizes);
  };

  const addPrize = (e) => {
    e.preventDefault();
    const prize = newPrize.trim();
    if (prize && !prizes.includes(prize)) {
      const updated = [...prizes, prize];
      saveLists(players, updated);
      setNewPrize('');
    }
  };

  const removePrize = (prize) => {
    const updated = prizes.filter(x => x !== prize);
    saveLists(players, updated);
  };

  const spin = () => {
    if (isSpinning || players.length === 0 || !selectedPrize) return;

    setIsSpinning(true);

    const winIdx = Math.floor(Math.random() * players.length);
    const sliceDeg = 360 / players.length;
    // Center of winning slice should land at top (0°/360°) after spin
    // Canvas draws from -90° so center of slice i is at: -90 + i*sliceDeg + sliceDeg/2
    const centerDeg = -90 + winIdx * sliceDeg + sliceDeg / 2;
    // We need this to land at top, meaning wheel should rotate so centerDeg = 0 at top
    const targetOffset = ((-centerDeg) % 360 + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = targetOffset - currentMod;
    if (delta < 0) delta += 360;
    // small random offset within slice (avoid exact center so it looks natural)
    const wobble = (Math.random() - 0.5) * sliceDeg * 0.6;
    const newRot = rotation + 1800 + delta + wobble;

    setRotation(newRot);

    setTimeout(() => {
      setIsSpinning(false);
      const winnerName = players[winIdx];
      const w = { player: winnerName, prize: selectedPrize, date: new Date().toLocaleString(), timestamp: Date.now() };
      setWinner(w);

      // Save winner to Firestore history
      addDoc(collection(db, 'history'), w);
      // Remove winner from players in Firestore
      const updatedPlayers = players.filter(x => x !== winnerName);
      saveLists(updatedPlayers, prizes);
    }, 4200);
  };

  if (!authChecked || (user && loading)) {
    return (
      <div className="app-root" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center', color: '#34d399' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎱</div>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '1rem', opacity: 0.7 }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLoginSuccess={() => { }} />;
  }

  const filteredHistory = history.filter(h => {
    if (!filterDate) return true;
    const d = new Date(h.timestamp);
    const dStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return dStr === filterDate;
  });

  return (
    <div className="app-root">
      <header className="app-header" style={{ position: 'relative' }}>
        <h1>Zoey's Billiard <span>Loyalty Rewards</span></h1>
        <p>Spin the wheel to reward your most loyal players!</p>
        <button className="logout-btn" onClick={() => signOut(auth)} style={{ position: 'absolute', right: 0, top: 0 }}>Logout</button>
      </header>

      <div className="main-grid">
        {/* ── Left: Winner History ── */}
        <div className="col-left">
          <div className="card">
            <div className="card-title" style={{ marginBottom: '0.5rem' }}>
              <IconClock /> {filterDate ? 'Recent Winners' : 'Winner History'}
            </div>
            <div className="date-filter">
              <input
                type="date"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
              />
            </div>
            {filteredHistory.length === 0 ? (
              <div className="history-empty">
                <div className="history-empty-icon"><IconStar /></div>
                <p>No winners found</p>
                <span>{filterDate ? 'No winners on this date.' : 'Spin the wheel to see the first winner here!'}</span>
              </div>
            ) : (
              <ul className="history-list">
                {filteredHistory.map((h, i) => (
                  <li key={h.id || i} className="history-item">
                    <div className="history-item-top">
                      <span className="history-item-name">{h.player}</span>
                      <span className="history-item-date">{h.date?.split(',')[0]}</span>
                    </div>
                    <span className="history-item-prize">🏆 {h.prize}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Center: Prize Roulette ── */}
        <div className="col-center">
          <div className="roulette-card">
            <div className="roulette-header">
              <IconGift /> Prize Roulette
            </div>

            <div className="prize-select-label">Select a prize for this spin</div>
            <div className="prize-select-wrapper">
              <select
                className="prize-select"
                value={selectedPrize}
                onChange={e => setSelectedPrize(e.target.value)}
                disabled={isSpinning}
              >
                {prizes.length === 0
                  ? <option value="">No prizes — add one →</option>
                  : prizes.map((p, i) => <option key={i} value={p}>{p}</option>)
                }
              </select>
              <span className="prize-select-arrow">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
              </span>
            </div>

            {/* Wheel */}
            <div className="wheel-scene">
              <div className="wheel-pointer-wrap">
                <div className="wheel-pointer-triangle" />
              </div>
              <div className="wheel-ring" />
              <div
                className="wheel-canvas"
                style={{ transform: `rotate(${rotation}deg)`, transition: isSpinning ? 'transform 4.2s cubic-bezier(0.17,0.67,0.12,1)' : 'none' }}
              >
                <WheelCanvas players={players} rotation={0} />
              </div>
              <button
                className="wheel-spin-btn"
                onClick={spin}
                disabled={isSpinning || players.length === 0 || !selectedPrize}
              >
                {isSpinning ? '...' : 'SPIN'}
              </button>
            </div>

            <button
              className="spin-cta-btn"
              onClick={spin}
              disabled={isSpinning || players.length === 0 || !selectedPrize}
            >
              {isSpinning ? 'SPINNING...' : 'SPIN THE WHEEL'}
            </button>

            {players.length === 0 && (
              <p className="no-players-msg">Add players to the list to start spinning!</p>
            )}

            <div style={{ marginTop: '1rem' }}>
              <div className="roulette-footer">
                <IconShield /> <span>Secure</span>
                <span className="roulette-footer-dot"> • </span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22C6.5 22 2 17.5 2 12S6.5 2 12 2s10 4.5 10 10-4.5 10-10 10z" /><path d="M9 12l2 2 4-4" /></svg>
                <span>Fair</span>
                <span className="roulette-footer-dot"> • </span>
                <IconEye /> <span>Transparent</span>
              </div>
              <div className="roulette-footer-sub">Every spin is recorded and verified.</div>
            </div>
          </div>
        </div>

        {/* ── Right: Players & Prizes ── */}
        <div className="col-right">
          {/* Players */}
          <div className="card">
            <div className="card-title">
              <IconUsers /> Loyal Players ({players.length})
            </div>
            <form className="add-form" onSubmit={addPlayer}>
              <input
                className="add-input"
                placeholder="Add player name..."
                value={newPlayer}
                onChange={e => setNewPlayer(e.target.value)}
              />
              <button className="add-btn" type="submit" disabled={!newPlayer.trim()}>Add</button>
            </form>
            <ul className="item-list">
              {players.map(p => (
                <li key={p} className="list-row">
                  <span className="list-row-name">{p}</span>
                  <button className="remove-btn" onClick={() => removePlayer(p)} title="Remove">×</button>
                </li>
              ))}
              {players.length === 0 && <li className="list-empty">No players added yet</li>}
            </ul>
          </div>

          {/* Prizes */}
          <div className="card">
            <div className="card-title">
              <IconTag /> Prizes List
            </div>
            <form className="add-form" onSubmit={addPrize}>
              <input
                className="add-input"
                placeholder="Add new prize..."
                value={newPrize}
                onChange={e => setNewPrize(e.target.value)}
              />
              <button className="add-btn" type="submit" disabled={!newPrize.trim()}>Add</button>
            </form>
            <ul className="item-list">
              {prizes.map(p => (
                <li key={p} className="list-row">
                  <span className="list-row-name">{p}</span>
                  <button className="remove-btn" onClick={() => removePrize(p)} title="Remove">×</button>
                </li>
              ))}
              {prizes.length === 0 && <li className="list-empty">No prizes added yet</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Winner Modal ── */}
      {winner && (
        <div className="winner-overlay">
          <div className="winner-card">
            {/* X close button */}
            <button className="winner-close" onClick={() => setWinner(null)}>✕</button>

            {/* Trophy with glow rays */}
            <div className="winner-trophy-wrap">
              <div className="winner-glow-rays" />
              {/* Confetti pieces */}
              {[
                { top: '18%', left: '12%', bg: '#34d399', rot: '-20deg', delay: '0s' },
                { top: '12%', left: '30%', bg: '#eab308', rot: '15deg', delay: '0.1s' },
                { top: '8%', left: '55%', bg: '#34d399', rot: '-10deg', delay: '0.05s' },
                { top: '15%', left: '72%', bg: '#eab308', rot: '30deg', delay: '0.15s' },
                { top: '25%', left: '85%', bg: '#34d399', rot: '-5deg', delay: '0s' },
                { top: '30%', left: '6%', bg: '#eab308', rot: '25deg', delay: '0.1s' },
              ].map((c, i) => (
                <div key={i} className="confetti-piece" style={{
                  top: c.top, left: c.left,
                  background: c.bg,
                  transform: `rotate(${c.rot})`,
                  animationDelay: c.delay,
                  animationDuration: '1.2s',
                  animationIterationCount: 'infinite',
                }} />
              ))}
              <div className="winner-trophy-circle">🏆</div>
            </div>

            {/* WE HAVE A WINNER! */}
            <div className="winner-headline">
              <span className="winner-diamond">♦</span>
              WE HAVE A WINNER!
              <span className="winner-diamond">♦</span>
            </div>

            {/* Name box */}
            <div className="winner-name-box">
              <div className="winner-name">{winner.player}</div>
            </div>

            {/* Prize */}
            <div className="winner-prize-row">Has won: <strong>{winner.prize}</strong></div>

            {/* Diamond divider */}
            <div className="winner-divider">♦</div>

            {/* Sub text */}
            <div className="winner-sub">
              They have been removed from the roulette<br />and added to the winner history.
            </div>

            {/* Checkmark */}
            <div className="winner-check">
              <div className="winner-check-circle">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>

            <button className="continue-btn" onClick={() => setWinner(null)}>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
