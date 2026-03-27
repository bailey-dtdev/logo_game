import { useState, useEffect, useRef, useCallback } from "react";

const LOGOS = [
  { url: "https://logo.clearbit.com/google.com?size=400", answers: ["google"] },
  { url: "https://logo.clearbit.com/apple.com?size=400", answers: ["apple"] },
  { url: "https://logo.clearbit.com/spotify.com?size=400", answers: ["spotify"] },
  { url: "https://logo.clearbit.com/netflix.com?size=400", answers: ["netflix"] },
  { url: "https://logo.clearbit.com/slack.com?size=400", answers: ["slack"] },
  { url: "https://logo.clearbit.com/airbnb.com?size=400", answers: ["airbnb"] },
  { url: "https://logo.clearbit.com/nike.com?size=400", answers: ["nike"] },
  { url: "https://logo.clearbit.com/adobe.com?size=400", answers: ["adobe"] },
  { url: "https://logo.clearbit.com/amazon.com?size=400", answers: ["amazon"] },
  { url: "https://logo.clearbit.com/shopify.com?size=400", answers: ["shopify"] },
  { url: "https://logo.clearbit.com/github.com?size=400", answers: ["github"] },
  { url: "https://logo.clearbit.com/mcdonalds.com?size=400", answers: ["mcdonalds", "mcdonald's", "maccas", "macca's"] },
  { url: "https://logo.clearbit.com/dropbox.com?size=400", answers: ["dropbox"] },
  { url: "https://logo.clearbit.com/wordpress.com?size=400", answers: ["wordpress"] },
  { url: "https://logo.clearbit.com/figma.com?size=400", answers: ["figma"] },
  { url: "https://logo.clearbit.com/twitch.tv?size=400", answers: ["twitch"] },
  { url: "https://logo.clearbit.com/canva.com?size=400", answers: ["canva"] },
  { url: "https://logo.clearbit.com/paypal.com?size=400", answers: ["paypal"] },
  { url: "https://logo.clearbit.com/stripe.com?size=400", answers: ["stripe"] },
  { url: "https://logo.clearbit.com/notion.so?size=400", answers: ["notion"] },
];

const TOTAL_ROUNDS = 12;
const ROUND_DURATION = 15000;
const MAX_POINTS = 1000;
const MIN_POINTS = 50;
const RESULT_DISPLAY_MS = 3500;
const COUNTDOWN_MS = 3000;
const POLL_INTERVAL = 600;

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function shuffleArray(arr, seed) {
  const shuffled = [...arr];
  let s = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function seedFromCode(code) {
  let seed = 0;
  for (let i = 0; i < code.length; i++) seed = seed * 31 + code.charCodeAt(i);
  return Math.abs(seed);
}

function calcPoints(guessTime, startTime) {
  const elapsed = guessTime - startTime;
  const fraction = Math.max(0, 1 - elapsed / ROUND_DURATION);
  return Math.max(MIN_POINTS, Math.round(MAX_POINTS * fraction));
}

async function storageSet(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), true);
    return true;
  } catch { return false; }
}

async function storageGet(key) {
  try {
    const result = await window.storage.get(key, true);
    return result ? JSON.parse(result.value) : null;
  } catch { return null; }
}

async function storageDelete(key) {
  try { await window.storage.delete(key, true); } catch {}
}

async function storageList(prefix) {
  try {
    const result = await window.storage.list(prefix, true);
    return result?.keys || [];
  } catch { return []; }
}

// ─── Pixelation via canvas ───
function PixelatedLogo({ src, blurLevel, size = 260 }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { imgRef.current = img; setLoaded(true); };
    img.onerror = () => { imgRef.current = null; setLoaded(true); };
    img.src = src;
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    if (!loaded || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = size;
    canvas.height = size;

    if (!imgRef.current) {
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#666";
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Loading...", size / 2, size / 2);
      return;
    }

    // blurLevel: 1 (clear) to 40 (very pixelated)
    const pixelSize = Math.max(1, Math.floor(blurLevel));
    const w = Math.max(2, Math.floor(size / pixelSize));
    const h = w;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    // Draw image centered/covered
    const img = imgRef.current;
    const scale = Math.max(w / img.width, h / img.height);
    const sw = img.width * scale;
    const sh = img.height * scale;
    const sx = (w - sw) / 2;
    const sy = (h - sh) / 2;

    // Draw small
    ctx.drawImage(img, sx, sy, sw, sh);
    // Actually we need a temp approach: draw small then scale up
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = w;
    tempCanvas.height = h;
    const tctx = tempCanvas.getContext("2d");
    tctx.imageSmoothingEnabled = true;

    const tscale = Math.max(w / img.width, h / img.height);
    const tw = img.width * tscale;
    const th = img.height * tscale;
    const tx = (w - tw) / 2;
    const ty = (h - th) / 2;
    tctx.drawImage(img, tx, ty, tw, th);

    // Scale up pixelated
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(tempCanvas, 0, 0, w, h, 0, 0, size, size);
  }, [loaded, blurLevel, size, src]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, borderRadius: 16, background: "#16162a" }}
    />
  );
}

// ─── Main Game ───
export default function LogoQuizGame() {
  const [phase, setPhase] = useState("join"); // join, lobby, countdown, playing, roundResult, gameOver
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [players, setPlayers] = useState([]);
  const [scores, setScores] = useState({});
  const [currentRound, setCurrentRound] = useState(0);
  const [guess, setGuess] = useState("");
  const [hasGuessed, setHasGuessed] = useState(false);
  const [guessResult, setGuessResult] = useState(null); // 'wrong' | null
  const [blurLevel, setBlurLevel] = useState(40);
  const [roundWinner, setRoundWinner] = useState(null);
  const [roundPoints, setRoundPoints] = useState(0);
  const [countdownNum, setCountdownNum] = useState(3);
  const [logoOrder, setLogoOrder] = useState([]);
  const [error, setError] = useState("");
  const [roundStartTime, setRoundStartTime] = useState(null);

  const pollRef = useRef(null);
  const animRef = useRef(null);
  const phaseRef = useRef(phase);
  const nameRef = useRef(name);
  const isHostRef = useRef(isHost);
  const roomRef = useRef(roomCode);
  const currentRoundRef = useRef(currentRound);
  const logoOrderRef = useRef(logoOrder);
  const roundStartRef = useRef(roundStartTime);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { nameRef.current = name; }, [name]);
  useEffect(() => { isHostRef.current = isHost; }, [isHost]);
  useEffect(() => { roomRef.current = roomCode; }, [roomCode]);
  useEffect(() => { currentRoundRef.current = currentRound; }, [currentRound]);
  useEffect(() => { logoOrderRef.current = logoOrder; }, [logoOrder]);
  useEffect(() => { roundStartRef.current = roundStartTime; }, [roundStartTime]);

  const stateKey = useCallback((code) => `logoquiz:${code}:state`, []);
  const playerKey = useCallback((code, pname) => `logoquiz:${code}:p:${pname}`, []);

  // ─── Create Room ───
  const createRoom = async () => {
    if (!name.trim()) { setError("Enter your name"); return; }
    const code = generateCode();
    const order = shuffleArray(LOGOS, seedFromCode(code)).slice(0, TOTAL_ROUNDS);
    const state = {
      phase: "lobby",
      host: name.trim(),
      players: [name.trim()],
      scores: { [name.trim()]: 0 },
      currentRound: 0,
      roundWinner: null,
      roundPoints: 0,
      roundStartTime: null,
      seed: seedFromCode(code),
    };
    await storageSet(stateKey(code), state);
    await storageSet(playerKey(code, name.trim()), { joined: true, guess: "", round: -1, guessTime: 0 });
    setRoomCode(code);
    setIsHost(true);
    setPlayers([name.trim()]);
    setScores({ [name.trim()]: 0 });
    setLogoOrder(order);
    setPhase("lobby");
    setError("");
  };

  // ─── Join Room ───
  const joinRoom = async () => {
    if (!name.trim()) { setError("Enter your name"); return; }
    if (!roomCode.trim() || roomCode.trim().length !== 4) { setError("Enter a 4-letter room code"); return; }
    const code = roomCode.trim().toUpperCase();
    const state = await storageGet(stateKey(code));
    if (!state) { setError("Room not found"); return; }
    if (state.phase !== "lobby") { setError("Game already in progress"); return; }
    if (state.players.includes(name.trim())) { setError("Name already taken"); return; }
    state.players.push(name.trim());
    state.scores[name.trim()] = 0;
    await storageSet(stateKey(code), state);
    await storageSet(playerKey(code, name.trim()), { joined: true, guess: "", round: -1, guessTime: 0 });
    const order = shuffleArray(LOGOS, state.seed).slice(0, TOTAL_ROUNDS);
    setRoomCode(code);
    setPlayers(state.players);
    setScores(state.scores);
    setLogoOrder(order);
    setPhase("lobby");
    setError("");
  };

  // ─── Start Game (Host) ───
  const startGame = async () => {
    const state = await storageGet(stateKey(roomRef.current));
    if (!state) return;
    state.phase = "countdown";
    state.currentRound = 0;
    state.roundWinner = null;
    state.roundStartTime = null;
    await storageSet(stateKey(roomRef.current), state);
  };

  // ─── Begin Round (Host) ───
  const beginRound = useCallback(async (roundNum) => {
    const state = await storageGet(stateKey(roomRef.current));
    if (!state) return;
    state.phase = "playing";
    state.currentRound = roundNum;
    state.roundWinner = null;
    state.roundPoints = 0;
    state.roundStartTime = Date.now();
    // Reset all player guesses
    for (const p of state.players) {
      await storageSet(playerKey(roomRef.current, p), { joined: true, guess: "", round: roundNum, guessTime: 0 });
    }
    await storageSet(stateKey(roomRef.current), state);
  }, [stateKey, playerKey]);

  // ─── Submit Guess ───
  const submitGuess = async () => {
    if (!guess.trim() || hasGuessed) return;
    const g = guess.trim().toLowerCase();
    setHasGuessed(true);
    setGuess("");
    const currentLogo = logoOrderRef.current[currentRoundRef.current];
    const isCorrect = currentLogo.answers.some(a => a === g);
    if (isCorrect) {
      await storageSet(playerKey(roomRef.current, nameRef.current), {
        joined: true, guess: g, round: currentRoundRef.current, guessTime: Date.now(), correct: true,
      });
      setGuessResult("correct");
    } else {
      await storageSet(playerKey(roomRef.current, nameRef.current), {
        joined: true, guess: g, round: currentRoundRef.current, guessTime: Date.now(), correct: false,
      });
      setGuessResult("wrong");
    }
  };

  // ─── Polling ───
  useEffect(() => {
    if (phase === "join") return;

    const poll = async () => {
      const code = roomRef.current;
      if (!code) return;
      const state = await storageGet(stateKey(code));
      if (!state) return;

      setPlayers(state.players);
      setScores(state.scores);

      // Host: check guesses during playing phase
      if (isHostRef.current && state.phase === "playing") {
        const currentLogo = logoOrderRef.current[state.currentRound];
        let winnerFound = null;
        let earliestTime = Infinity;

        for (const p of state.players) {
          const pd = await storageGet(playerKey(code, p));
          if (pd && pd.round === state.currentRound && pd.correct && pd.guessTime < earliestTime) {
            winnerFound = p;
            earliestTime = pd.guessTime;
          }
        }

        if (winnerFound) {
          const pts = calcPoints(earliestTime, state.roundStartTime);
          state.roundWinner = winnerFound;
          state.roundPoints = pts;
          state.scores[winnerFound] = (state.scores[winnerFound] || 0) + pts;
          state.phase = "roundResult";
          await storageSet(stateKey(code), state);
        } else if (Date.now() - state.roundStartTime > ROUND_DURATION + 1500) {
          state.phase = "roundResult";
          state.roundWinner = null;
          state.roundPoints = 0;
          await storageSet(stateKey(code), state);
        }
      }

      // Host: auto-advance from roundResult
      if (isHostRef.current && state.phase === "roundResult" && state._resultShownAt) {
        if (Date.now() - state._resultShownAt > RESULT_DISPLAY_MS) {
          if (state.currentRound + 1 >= TOTAL_ROUNDS) {
            state.phase = "gameOver";
            await storageSet(stateKey(code), state);
          } else {
            state.phase = "countdown";
            state.currentRound = state.currentRound + 1;
            state._resultShownAt = null;
            await storageSet(stateKey(code), state);
          }
        }
      }

      if (isHostRef.current && state.phase === "roundResult" && !state._resultShownAt) {
        state._resultShownAt = Date.now();
        await storageSet(stateKey(code), state);
      }

      // Sync local phase from server state
      if (state.phase === "countdown" && phaseRef.current !== "countdown") {
        setCurrentRound(state.currentRound);
        setRoundWinner(null);
        setHasGuessed(false);
        setGuessResult(null);
        setBlurLevel(40);
        setPhase("countdown");
        setCountdownNum(3);

        // Run countdown then start playing
        if (isHostRef.current) {
          setTimeout(async () => {
            await beginRound(state.currentRound);
          }, COUNTDOWN_MS);
        }
      }

      if (state.phase === "playing" && phaseRef.current !== "playing") {
        setPhase("playing");
        setRoundStartTime(state.roundStartTime);
        setHasGuessed(false);
        setGuessResult(null);
        setGuess("");
        setBlurLevel(40);
      }

      if (state.phase === "playing") {
        setRoundStartTime(state.roundStartTime);
      }

      if (state.phase === "roundResult" && phaseRef.current !== "roundResult") {
        setRoundWinner(state.roundWinner);
        setRoundPoints(state.roundPoints);
        setPhase("roundResult");
        setBlurLevel(1);
      }

      if (state.phase === "gameOver" && phaseRef.current !== "gameOver") {
        setPhase("gameOver");
        setScores(state.scores);
      }

      if (state.phase === "lobby") {
        setPlayers(state.players);
        setScores(state.scores);
      }
    };

    pollRef.current = setInterval(poll, POLL_INTERVAL);
    return () => clearInterval(pollRef.current);
  }, [phase, stateKey, playerKey, beginRound]);

  // ─── Blur animation during playing ───
  useEffect(() => {
    if (phase !== "playing" || !roundStartTime) return;
    let raf;
    const animate = () => {
      const elapsed = Date.now() - roundStartTime;
      const fraction = Math.min(1, elapsed / ROUND_DURATION);
      const bl = Math.max(1, 40 * (1 - fraction));
      setBlurLevel(bl);
      if (fraction < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [phase, roundStartTime]);

  // ─── Countdown ticker ───
  useEffect(() => {
    if (phase !== "countdown") return;
    setCountdownNum(3);
    const t1 = setTimeout(() => setCountdownNum(2), 1000);
    const t2 = setTimeout(() => setCountdownNum(1), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [phase, currentRound]);

  // ─── Cleanup on unmount ───
  useEffect(() => {
    return () => {
      clearInterval(pollRef.current);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  const currentLogo = logoOrder[currentRound];

  const sortedScores = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  // ─── RENDER ───
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0f0f23 100%)",
      color: "#e0e0ff",
      fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Ambient dots */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", opacity: 0.06 }}>
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: 4, height: 4, borderRadius: "50%", background: "#8888ff",
            left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`,
          }} />
        ))}
      </div>

      {/* ─── JOIN ─── */}
      {phase === "join" && (
        <div style={{ textAlign: "center", maxWidth: 400, width: "100%" }}>
          <div style={{ fontSize: 48, fontWeight: 900, letterSpacing: -2, marginBottom: 4, background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            LOGO QUIZ
          </div>
          <p style={{ color: "#8888aa", marginBottom: 32, fontSize: 14 }}>Guess the logo before anyone else</p>

          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name"
            maxLength={16}
            style={{
              width: "100%", padding: "14px 18px", borderRadius: 12, border: "2px solid #2a2a4a",
              background: "#12122a", color: "#e0e0ff", fontSize: 16, outline: "none", marginBottom: 12,
              fontFamily: "inherit", boxSizing: "border-box",
            }}
            onFocus={e => e.target.style.borderColor = "#7c5cfc"}
            onBlur={e => e.target.style.borderColor = "#2a2a4a"}
          />

          <button onClick={createRoom} style={{
            width: "100%", padding: "14px 0", borderRadius: 12, border: "none",
            background: "linear-gradient(135deg, #7c5cfc, #6044e0)", color: "#fff",
            fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 20,
            transition: "transform 0.1s", letterSpacing: 0.5,
          }}
          onMouseDown={e => e.target.style.transform = "scale(0.97)"}
          onMouseUp={e => e.target.style.transform = "scale(1)"}
          >
            CREATE ROOM
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: "#2a2a4a" }} />
            <span style={{ color: "#555", fontSize: 12 }}>OR JOIN</span>
            <div style={{ flex: 1, height: 1, background: "#2a2a4a" }} />
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase().slice(0, 4))}
              placeholder="ROOM CODE"
              maxLength={4}
              style={{
                flex: 1, padding: "14px 18px", borderRadius: 12, border: "2px solid #2a2a4a",
                background: "#12122a", color: "#e0e0ff", fontSize: 18, outline: "none",
                fontFamily: "inherit", textAlign: "center", letterSpacing: 8,
              }}
              onFocus={e => e.target.style.borderColor = "#ff6eb4"}
              onBlur={e => e.target.style.borderColor = "#2a2a4a"}
            />
            <button onClick={joinRoom} style={{
              padding: "14px 24px", borderRadius: 12, border: "none",
              background: "linear-gradient(135deg, #ff6eb4, #e0449a)", color: "#fff",
              fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
            }}>
              JOIN
            </button>
          </div>

          {error && <p style={{ color: "#ff6eb4", marginTop: 12, fontSize: 13 }}>{error}</p>}
        </div>
      )}

      {/* ─── LOBBY ─── */}
      {phase === "lobby" && (
        <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
          <div style={{ fontSize: 13, color: "#8888aa", marginBottom: 4, letterSpacing: 2, textTransform: "uppercase" }}>Room Code</div>
          <div style={{
            fontSize: 56, fontWeight: 900, letterSpacing: 14,
            background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: 32,
          }}>
            {roomCode}
          </div>

          <div style={{
            background: "#12122a", borderRadius: 16, padding: 24,
            border: "1px solid #2a2a4a", marginBottom: 24,
          }}>
            <div style={{ fontSize: 12, color: "#8888aa", marginBottom: 16, letterSpacing: 1 }}>
              PLAYERS ({players.length})
            </div>
            {players.map((p, i) => (
              <div key={p} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 0",
                borderBottom: i < players.length - 1 ? "1px solid #1e1e3a" : "none",
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: `hsl(${i * 47 + 200}, 70%, 50%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 700, color: "#fff",
                }}>
                  {p[0].toUpperCase()}
                </div>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{p}</span>
                {scores[p] !== undefined && i === 0 && (
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#7c5cfc", background: "#1e1e3a", padding: "3px 10px", borderRadius: 20 }}>HOST</span>
                )}
              </div>
            ))}
          </div>

          {isHost ? (
            <button onClick={startGame} disabled={players.length < 2} style={{
              width: "100%", padding: "16px 0", borderRadius: 12, border: "none",
              background: players.length < 2 ? "#2a2a4a" : "linear-gradient(135deg, #7c5cfc, #6044e0)",
              color: players.length < 2 ? "#555" : "#fff",
              fontSize: 16, fontWeight: 700, cursor: players.length < 2 ? "not-allowed" : "pointer",
              fontFamily: "inherit",
            }}>
              {players.length < 2 ? "WAITING FOR PLAYERS..." : "START GAME"}
            </button>
          ) : (
            <div style={{
              padding: "16px 0", borderRadius: 12, border: "2px dashed #2a2a4a",
              color: "#8888aa", fontSize: 14, textAlign: "center",
            }}>
              Waiting for host to start...
            </div>
          )}
        </div>
      )}

      {/* ─── COUNTDOWN ─── */}
      {phase === "countdown" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 14, color: "#8888aa", marginBottom: 12, letterSpacing: 2 }}>
            ROUND {currentRound + 1} / {TOTAL_ROUNDS}
          </div>
          <div style={{
            fontSize: 120, fontWeight: 900, lineHeight: 1,
            background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "pulse 1s ease-in-out infinite",
          }}>
            {countdownNum}
          </div>
          <style>{`@keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
        </div>
      )}

      {/* ─── PLAYING ─── */}
      {phase === "playing" && currentLogo && (
        <div style={{ textAlign: "center", width: "100%", maxWidth: 500 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, padding: "0 4px" }}>
            <span style={{ fontSize: 13, color: "#8888aa" }}>ROUND {currentRound + 1} / {TOTAL_ROUNDS}</span>
            <span style={{ fontSize: 13, color: "#7c5cfc", fontWeight: 600 }}>
              {Math.max(0, Math.round((ROUND_DURATION - (Date.now() - (roundStartTime || Date.now()))) / 1000))}s
            </span>
          </div>

          {/* Timer bar */}
          <div style={{ width: "100%", height: 4, background: "#1e1e3a", borderRadius: 2, marginBottom: 24, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 2,
              background: "linear-gradient(90deg, #7c5cfc, #ff6eb4)",
              width: `${Math.max(0, (1 - (Date.now() - (roundStartTime || Date.now())) / ROUND_DURATION)) * 100}%`,
              transition: "width 0.3s linear",
            }} />
          </div>

          <div style={{
            display: "inline-block", borderRadius: 20, padding: 24,
            background: "#12122a", border: "1px solid #2a2a4a",
            marginBottom: 24,
          }}>
            <PixelatedLogo src={currentLogo.url} blurLevel={blurLevel} size={240} />
          </div>

          {!hasGuessed ? (
            <div style={{ display: "flex", gap: 8, maxWidth: 400, margin: "0 auto" }}>
              <input
                value={guess}
                onChange={e => setGuess(e.target.value)}
                onKeyDown={e => e.key === "Enter" && submitGuess()}
                placeholder="Type your guess..."
                autoFocus
                style={{
                  flex: 1, padding: "14px 18px", borderRadius: 12, border: "2px solid #2a2a4a",
                  background: "#12122a", color: "#e0e0ff", fontSize: 16, outline: "none",
                  fontFamily: "inherit",
                }}
                onFocus={e => e.target.style.borderColor = "#7c5cfc"}
                onBlur={e => e.target.style.borderColor = "#2a2a4a"}
              />
              <button onClick={submitGuess} style={{
                padding: "14px 28px", borderRadius: 12, border: "none",
                background: "linear-gradient(135deg, #7c5cfc, #6044e0)", color: "#fff",
                fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
              }}>
                GUESS
              </button>
            </div>
          ) : (
            <div style={{
              padding: "14px 24px", borderRadius: 12,
              background: guessResult === "correct" ? "rgba(76,175,80,0.15)" : guessResult === "wrong" ? "rgba(255,82,82,0.15)" : "#1e1e3a",
              border: `1px solid ${guessResult === "correct" ? "#4caf50" : guessResult === "wrong" ? "#ff5252" : "#2a2a4a"}`,
              color: guessResult === "correct" ? "#4caf50" : guessResult === "wrong" ? "#ff5252" : "#8888aa",
              fontSize: 14, fontWeight: 600,
            }}>
              {guessResult === "correct" ? "✓ Waiting for results..." : guessResult === "wrong" ? "✗ Wrong — locked out this round" : "Guess submitted..."}
            </div>
          )}

          {/* Mini scoreboard */}
          <div style={{ marginTop: 24, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            {sortedScores.map(([p, s]) => (
              <div key={p} style={{
                padding: "6px 14px", borderRadius: 20, background: "#1e1e3a",
                fontSize: 12, color: p === name ? "#7c5cfc" : "#8888aa",
                fontWeight: p === name ? 700 : 400,
                border: p === name ? "1px solid #7c5cfc33" : "1px solid transparent",
              }}>
                {p}: {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── ROUND RESULT ─── */}
      {phase === "roundResult" && currentLogo && (
        <div style={{ textAlign: "center" }}>
          <div style={{
            display: "inline-block", borderRadius: 20, padding: 20,
            background: "#12122a", border: "1px solid #2a2a4a", marginBottom: 20,
          }}>
            <PixelatedLogo src={currentLogo.url} blurLevel={1} size={180} />
          </div>

          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4, textTransform: "capitalize" }}>
            {currentLogo.answers[0]}
          </div>

          {roundWinner ? (
            <div style={{ marginTop: 16 }}>
              <div style={{
                display: "inline-block", padding: "12px 32px", borderRadius: 16,
                background: "linear-gradient(135deg, rgba(124,92,252,0.2), rgba(255,110,180,0.2))",
                border: "1px solid #7c5cfc44",
              }}>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#ff6eb4" }}>{roundWinner}</span>
                <span style={{ color: "#8888aa", margin: "0 8px" }}>got it!</span>
                <span style={{ fontWeight: 800, color: "#7c5cfc" }}>+{roundPoints}</span>
              </div>
            </div>
          ) : (
            <div style={{ color: "#ff5252", marginTop: 16, fontSize: 15, fontWeight: 600 }}>
              Time's up — nobody got it!
            </div>
          )}
        </div>
      )}

      {/* ─── GAME OVER ─── */}
      {phase === "gameOver" && (
        <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
          <div style={{
            fontSize: 40, fontWeight: 900, marginBottom: 8,
            background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            GAME OVER
          </div>

          <div style={{
            background: "#12122a", borderRadius: 16, padding: 24,
            border: "1px solid #2a2a4a", marginTop: 24,
          }}>
            {sortedScores.map(([p, s], i) => (
              <div key={p} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 0",
                borderBottom: i < sortedScores.length - 1 ? "1px solid #1e1e3a" : "none",
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%",
                  background: i === 0 ? "linear-gradient(135deg, #ffd700, #ffaa00)" : i === 1 ? "linear-gradient(135deg, #c0c0c0, #999)" : i === 2 ? "linear-gradient(135deg, #cd7f32, #a0522d)" : "#2a2a4a",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 900, color: i < 3 ? "#000" : "#888",
                }}>
                  {i + 1}
                </div>
                <span style={{ fontWeight: 700, fontSize: 16, flex: 1, textAlign: "left" }}>{p}</span>
                <span style={{
                  fontWeight: 800, fontSize: 18,
                  color: i === 0 ? "#ffd700" : "#7c5cfc",
                }}>{s}</span>
              </div>
            ))}
          </div>

          <button onClick={() => { setPhase("join"); setRoomCode(""); setName(""); setScores({}); setPlayers([]); }} style={{
            marginTop: 24, width: "100%", padding: "16px 0", borderRadius: 12, border: "none",
            background: "linear-gradient(135deg, #7c5cfc, #6044e0)", color: "#fff",
            fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
          }}>
            PLAY AGAIN
          </button>
        </div>
      )}
    </div>
  );
}
