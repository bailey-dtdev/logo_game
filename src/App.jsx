import { useState, useEffect, useRef, useCallback } from "react";
import { ref, set, get, onValue, update } from "firebase/database";
import { db } from "./firebase";

// ─── Logo data ───
const LOGO_TOKEN = "pk_Q4DsuyJpTwmE1eGnqIr_GQ";
const logoUrl = (domain) => `https://img.logo.dev/${domain}?token=${LOGO_TOKEN}&size=400`;

const LOGOS = [
  { url: logoUrl("google.com"), answers: ["google"] },
  { url: logoUrl("apple.com"), answers: ["apple"] },
  { url: logoUrl("spotify.com"), answers: ["spotify"] },
  { url: logoUrl("netflix.com"), answers: ["netflix"] },
  { url: logoUrl("slack.com"), answers: ["slack"] },
  { url: logoUrl("airbnb.com"), answers: ["airbnb"] },
  { url: logoUrl("nike.com"), answers: ["nike"] },
  { url: logoUrl("adobe.com"), answers: ["adobe"] },
  { url: logoUrl("amazon.com"), answers: ["amazon"] },
  { url: logoUrl("shopify.com"), answers: ["shopify"] },
  { url: logoUrl("github.com"), answers: ["github"] },
  { url: logoUrl("mcdonalds.com"), answers: ["mcdonalds", "mcdonald's", "maccas", "macca's"] },
  { url: logoUrl("dropbox.com"), answers: ["dropbox"] },
  { url: logoUrl("wordpress.com"), answers: ["wordpress"] },
  { url: logoUrl("figma.com"), answers: ["figma"] },
  { url: logoUrl("twitch.tv"), answers: ["twitch"] },
  { url: logoUrl("canva.com"), answers: ["canva"] },
  { url: logoUrl("paypal.com"), answers: ["paypal"] },
  { url: logoUrl("stripe.com"), answers: ["stripe"] },
  { url: logoUrl("notion.so"), answers: ["notion"] },

  // ENTERTAINMENT
  { url: logoUrl("hbo.com"), answers: ["hbo"] },
  { url: logoUrl("disney.com"), answers: ["disney"] },
  { url: logoUrl("pixar.com"), answers: ["pixar"] },
  { url: logoUrl("marvel.com"), answers: ["marvel"] },
  { url: logoUrl("warnerbros.com"), answers: ["warner bros", "warner brothers"] },
  { url: logoUrl("paramount.com"), answers: ["paramount"] },
  { url: logoUrl("universalpictures.com"), answers: ["universal"] },

  // GAMING
  { url: logoUrl("playstation.com"), answers: ["playstation", "ps"] },
  { url: logoUrl("xbox.com"), answers: ["xbox"] },
  { url: logoUrl("nintendo.com"), answers: ["nintendo"] },
  { url: logoUrl("epicgames.com"), answers: ["epic games"] },
  { url: logoUrl("ea.com"), answers: ["ea", "electronic arts"] },
  { url: logoUrl("rockstargames.com"), answers: ["rockstar"] },
  { url: logoUrl("ubisoft.com"), answers: ["ubisoft"] },
  { url: logoUrl("steamcommunity.com"), answers: ["steam"] },

  // FINANCE / PAYMENTS
  { url: logoUrl("visa.com"), answers: ["visa"] },
  { url: logoUrl("mastercard.com"), answers: ["mastercard"] },
  { url: logoUrl("amex.com"), answers: ["american express", "amex"] },
  { url: logoUrl("squareup.com"), answers: ["square"] },

  // AIRLINES
  { url: logoUrl("qantas.com"), answers: ["qantas"] },
  { url: logoUrl("emirates.com"), answers: ["emirates"] },
  { url: logoUrl("singaporeair.com"), answers: ["singapore airlines"] },
  { url: logoUrl("delta.com"), answers: ["delta"] },
  { url: logoUrl("united.com"), answers: ["united"] },
  { url: logoUrl("britishairways.com"), answers: ["british airways"] },

  // SPORTS
  { url: logoUrl("nba.com"), answers: ["nba"] },
  { url: logoUrl("nfl.com"), answers: ["nfl"] },
  { url: logoUrl("espn.com"), answers: ["espn"] },

  // SOFTWARE / DEV
  { url: logoUrl("docker.com"), answers: ["docker"] },
  { url: logoUrl("kubernetes.io"), answers: ["kubernetes", "k8s"] },
  { url: logoUrl("gitlab.com"), answers: ["gitlab"] },
  { url: logoUrl("bitbucket.org"), answers: ["bitbucket"] },
  { url: logoUrl("jira.com"), answers: ["jira"] },
  { url: logoUrl("atlassian.com"), answers: ["atlassian"] },

  // EDUCATION / PLATFORMS
  { url: logoUrl("coursera.org"), answers: ["coursera"] },
  { url: logoUrl("udemy.com"), answers: ["udemy"] },
  { url: logoUrl("khanacademy.org"), answers: ["khan academy"] },
  { url: logoUrl("duolingo.com"), answers: ["duolingo"] },

  // DELIVERY / FOOD APPS
  { url: logoUrl("ubereats.com"), answers: ["uber eats"] },
  { url: logoUrl("doordash.com"), answers: ["doordash"] },
  { url: logoUrl("deliveroo.com"), answers: ["deliveroo"] },
  { url: logoUrl("menulog.com.au"), answers: ["menulog"] },

  // RANDOM GOOD ONES
  { url: logoUrl("lego.com"), answers: ["lego"] },
  { url: logoUrl("ferrari.com"), answers: ["ferrari"] },
  { url: logoUrl("lamborghini.com"), answers: ["lamborghini"] },
  { url: logoUrl("rolex.com"), answers: ["rolex"] },
  { url: logoUrl("casio.com"), answers: ["casio"] },
  { url: logoUrl("sony.com"), answers: ["sony"] },
  { url: logoUrl("panasonic.com"), answers: ["panasonic"] },
  { url: logoUrl("philips.com"), answers: ["philips"] },
  { url: logoUrl("shell.com"), answers: ["shell"] },
  { url: logoUrl("bp.com"), answers: ["bp"] },

    { url: logoUrl("missiveapp.com"), answers: ["missive"] },
  { url: logoUrl("notion.so"), answers: ["notion"] },
  { url: logoUrl("gmail.com"), answers: ["gmail"] },
  { url: logoUrl("webflow.com"), answers: ["webflow"] },
  { url: logoUrl("wordpress.com"), answers: ["wordpress", "wp"] },
  { url: logoUrl("seranking.com"), answers: ["se ranking", "seranking"] },
  { url: logoUrl("code.visualstudio.com"), answers: ["vscode", "vs code", "visual studio code"] },

  // DEV TOOLS
  { url: logoUrl("github.com"), answers: ["github"] },
  { url: logoUrl("gitlab.com"), answers: ["gitlab"] },
  { url: logoUrl("bitbucket.org"), answers: ["bitbucket"] },
  { url: logoUrl("postman.com"), answers: ["postman"] },
  { url: logoUrl("insomnia.rest"), answers: ["insomnia"] },
  { url: logoUrl("vercel.com"), answers: ["vercel"] },
  { url: logoUrl("netlify.com"), answers: ["netlify"] },
  { url: logoUrl("heroku.com"), answers: ["heroku"] },
  { url: logoUrl("docker.com"), answers: ["docker"] },
  { url: logoUrl("kubernetes.io"), answers: ["kubernetes", "k8s"] },
  { url: logoUrl("digitalocean.com"), answers: ["digitalocean"] },

  // DESIGN / BUILD
  { url: logoUrl("figma.com"), answers: ["figma"] },
  { url: logoUrl("adobe.com"), answers: ["adobe"] },
  { url: logoUrl("canva.com"), answers: ["canva"] },
  { url: logoUrl("framer.com"), answers: ["framer"] },
  { url: logoUrl("sketch.com"), answers: ["sketch"] },

  // SEO / MARKETING
  { url: logoUrl("ahrefs.com"), answers: ["ahrefs"] },
  { url: logoUrl("semrush.com"), answers: ["semrush"] },
  { url: logoUrl("moz.com"), answers: ["moz"] },
  { url: logoUrl("screamingfrog.co.uk"), answers: ["screaming frog"] },
  { url: logoUrl("yoast.com"), answers: ["yoast"] },
  { url: logoUrl("surferseo.com"), answers: ["surfer", "surfer seo"] },
  { url: logoUrl("ubersuggest.com"), answers: ["ubersuggest"] },

  // ANALYTICS / TRACKING
  { url: logoUrl("analytics.google.com"), answers: ["google analytics", "ga"] },
  { url: logoUrl("search.google.com"), answers: ["google search console", "search console"] },
  { url: logoUrl("hotjar.com"), answers: ["hotjar"] },
  { url: logoUrl("mixpanel.com"), answers: ["mixpanel"] },

  // CMS / SITE BUILDERS
  { url: logoUrl("shopify.com"), answers: ["shopify"] },
  { url: logoUrl("wix.com"), answers: ["wix"] },
  { url: logoUrl("squarespace.com"), answers: ["squarespace"] },

  // PRODUCTIVITY / TEAM
  { url: logoUrl("slack.com"), answers: ["slack"] },
  { url: logoUrl("trello.com"), answers: ["trello"] },
  { url: logoUrl("asana.com"), answers: ["asana"] },
  { url: logoUrl("clickup.com"), answers: ["clickup"] },
  { url: logoUrl("loom.com"), answers: ["loom"] },

  // EMAIL / CRM
  { url: logoUrl("mailchimp.com"), answers: ["mailchimp"] },
  { url: logoUrl("hubspot.com"), answers: ["hubspot"] },
  { url: logoUrl("salesforce.com"), answers: ["salesforce"] },
  { url: logoUrl("brevo.com"), answers: ["brevo", "sendinblue"] },

  // EXTRA NICE ONES
  { url: logoUrl("openai.com"), answers: ["openai", "chatgpt"] },
  { url: logoUrl("zapier.com"), answers: ["zapier"] },
  { url: logoUrl("stripe.com"), answers: ["stripe"] },
  { url: logoUrl("cloudflare.com"), answers: ["cloudflare"] },
  { url: logoUrl("namecheap.com"), answers: ["namecheap"] },
];

// ─── Constants ───
const TOTAL_ROUNDS = 15;
const ROUND_DURATION = 15000;
const MAX_POINTS = 1000;
const MIN_POINTS = 50;
const RESULT_DISPLAY_MS = 3500;
const COUNTDOWN_MS = 3000;

// ─── Helpers ───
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

// ─── Firebase path helpers ───
const roomPath = (code) => `rooms/${code}`;
const statePath = (code) => `rooms/${code}/state`;
const playersPath = (code) => `rooms/${code}/players`;
const playerPath = (code, name) => `rooms/${code}/players/${name}`;
const scoresPath = (code) => `rooms/${code}/scores`;

// ─── Pixelated Logo (CSS-based, no CORS issues) ───
function PixelatedLogo({ src, progress, size = 260 }) {
  // progress: 0 (start, fully blurred) → 1 (end, clear)
  // Blur clears completely by halfway (progress=0.5) so players can identify tricky logos
  const halfProgress = Math.min(1, progress * 2); // reaches 1.0 at halfway
  const blurPx = Math.max(0, 85 * (1 - halfProgress));

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 16,
        background: "#16162a",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <img
        src={src}
        alt=""
        style={{
          width: size * 0.7,
          height: size * 0.7,
          objectFit: "contain",
          filter: `blur(${blurPx}px)`,
          willChange: "filter",
          transform: "translateZ(0)",
        }}
      />
    </div>
  );
}

// ─── Main Game Component ───
export default function LogoQuizGame() {
  const [phase, setPhase] = useState("join");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [inRoom, setInRoom] = useState(false);
  const [players, setPlayers] = useState([]);
  const [scores, setScores] = useState({});
  const [currentRound, setCurrentRound] = useState(0);
  const [guess, setGuess] = useState("");
  const [hasGuessed, setHasGuessed] = useState(false);
  const [guessResult, setGuessResult] = useState(null);
  const [roundProgress, setRoundProgress] = useState(0); // 0 (start) → 1 (time up)
  const [roundWinner, setRoundWinner] = useState(null);
  const [roundPoints, setRoundPoints] = useState(0);
  const [countdownNum, setCountdownNum] = useState(3);
  const [logoOrder, setLogoOrder] = useState([]);
  const [error, setError] = useState("");
  const [roundStartTime, setRoundStartTime] = useState(null);
  const [otherGuesses, setOtherGuesses] = useState([]); // [{name, guess, correct}]

  // Refs for async/callback access
  const phaseRef = useRef(phase);
  const isHostRef = useRef(isHost);
  const nameRef = useRef(name);
  const currentRoundRef = useRef(currentRound);
  const logoOrderRef = useRef(logoOrder);
  const roundResolvedRef = useRef(false);
  const playersListRef = useRef(players);
  const scoresObjRef = useRef(scores);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { isHostRef.current = isHost; }, [isHost]);
  useEffect(() => { nameRef.current = name; }, [name]);
  useEffect(() => { currentRoundRef.current = currentRound; }, [currentRound]);
  useEffect(() => { logoOrderRef.current = logoOrder; }, [logoOrder]);
  useEffect(() => { playersListRef.current = players; }, [players]);
  useEffect(() => { scoresObjRef.current = scores; }, [scores]);

  // ─── Firebase listener ───
  useEffect(() => {
    if (!inRoom || !roomCode) return;

    const unsub = onValue(ref(db, roomPath(roomCode)), (snapshot) => {
      const data = snapshot.val();
      if (!data || !data.state) return;

      const playerNames = Object.keys(data.players || {});
      const scoresData = data.scores || {};
      setPlayers(playerNames);
      setScores(scoresData);
      playersListRef.current = playerNames;
      scoresObjRef.current = scoresData;

      const serverPhase = data.state.phase;
      const serverRound = data.state.currentRound || 0;

      // ─── Phase transitions ───
      if (serverPhase === "lobby") {
        setPhase("lobby");
      }

      if (serverPhase === "countdown" && (phaseRef.current !== "countdown" || currentRoundRef.current !== serverRound)) {
        setPhase("countdown");
        setCurrentRound(serverRound);
        setRoundWinner(null);
        setHasGuessed(false);
        setGuessResult(null);
        setRoundProgress(0);
        setCountdownNum(3);
        setOtherGuesses([]);
        roundResolvedRef.current = false;
        phaseRef.current = "countdown";
        currentRoundRef.current = serverRound;
      }

      if (serverPhase === "playing" && phaseRef.current !== "playing") {
        setPhase("playing");
        setRoundStartTime(data.state.roundStartTime);
        setCurrentRound(serverRound);
        setHasGuessed(false);
        setGuessResult(null);
        setGuess("");
        setRoundProgress(0);
        setOtherGuesses([]);
        phaseRef.current = "playing";
        currentRoundRef.current = serverRound;
      }

      if (serverPhase === "playing") {
        setRoundStartTime(data.state.roundStartTime);

        // Track other players' guesses in real time
        if (data.players) {
          const trimmedName = nameRef.current?.trim();
          const guesses = [];
          for (const [pName, pData] of Object.entries(data.players)) {
            if (pName !== trimmedName && pData && pData.round === serverRound && pData.guessTime > 0 && pData.guess) {
              guesses.push({ name: pName, guess: pData.guess, correct: pData.correct });
            }
          }
          setOtherGuesses(guesses);
        }
      }

      // Host: check for correct guesses during playing
      if (isHostRef.current && serverPhase === "playing" && !roundResolvedRef.current && data.players) {
        let winnerFound = null;
        let earliestTime = Infinity;

        for (const [pName, pData] of Object.entries(data.players)) {
          if (pData && pData.round === serverRound && pData.correct === true && pData.guessTime < earliestTime) {
            winnerFound = pName;
            earliestTime = pData.guessTime;
          }
        }

        if (winnerFound) {
          roundResolvedRef.current = true;
          const pts = calcPoints(earliestTime, data.state.roundStartTime);
          const newScores = { ...scoresData };
          newScores[winnerFound] = (newScores[winnerFound] || 0) + pts;

          update(ref(db, statePath(roomCode)), {
            phase: "roundResult",
            roundWinner: winnerFound,
            roundPoints: pts,
          });
          set(ref(db, scoresPath(roomCode)), newScores);
        } else {
          // Check if ALL players have guessed wrong this round
          const playerEntries = Object.entries(data.players);
          const allGuessed = playerEntries.every(
            ([, pData]) => pData && pData.round === serverRound && pData.guessTime > 0
          );
          const noneCorrect = playerEntries.every(
            ([, pData]) => !(pData && pData.round === serverRound && pData.correct === true)
          );
          if (allGuessed && noneCorrect) {
            roundResolvedRef.current = true;
            update(ref(db, statePath(roomCode)), {
              phase: "roundResult",
              roundWinner: null,
              roundPoints: 0,
            });
          }
        }
      }

      if (serverPhase === "roundResult" && phaseRef.current !== "roundResult") {
        setRoundWinner(data.state.roundWinner || null);
        setRoundPoints(data.state.roundPoints || 0);
        setRoundProgress(1);
        setPhase("roundResult");
        phaseRef.current = "roundResult";
      }

      if (serverPhase === "gameOver" && phaseRef.current !== "gameOver") {
        setPhase("gameOver");
        phaseRef.current = "gameOver";
      }
    });

    return () => unsub();
  }, [inRoom, roomCode]);

  // ─── Host: countdown → playing ───
  useEffect(() => {
    if (phase !== "countdown" || !isHost) return;
    const timeout = setTimeout(async () => {
      // Reset all player guesses for this round
      const resetUpdates = {};
      for (const p of playersListRef.current) {
        resetUpdates[`${playerPath(roomCode, p)}/guess`] = "";
        resetUpdates[`${playerPath(roomCode, p)}/round`] = currentRoundRef.current;
        resetUpdates[`${playerPath(roomCode, p)}/guessTime`] = 0;
        resetUpdates[`${playerPath(roomCode, p)}/correct`] = false;
      }
      // Use root-level multi-path update
      await update(ref(db), resetUpdates);

      await update(ref(db, statePath(roomCode)), {
        phase: "playing",
        roundStartTime: Date.now(),
        roundWinner: null,
        roundPoints: 0,
      });
    }, COUNTDOWN_MS);
    return () => clearTimeout(timeout);
  }, [phase, isHost, roomCode, currentRound]);

  // ─── Host: time's up fallback ───
  useEffect(() => {
    if (phase !== "playing" || !isHost || !roundStartTime) return;
    const timeLeft = ROUND_DURATION - (Date.now() - roundStartTime) + 1500;
    const timeout = setTimeout(() => {
      if (phaseRef.current === "playing" && !roundResolvedRef.current) {
        roundResolvedRef.current = true;
        update(ref(db, statePath(roomCode)), {
          phase: "roundResult",
          roundWinner: null,
          roundPoints: 0,
        });
      }
    }, Math.max(100, timeLeft));
    return () => clearTimeout(timeout);
  }, [phase, isHost, roundStartTime, roomCode]);

  // ─── Host: advance from roundResult ───
  useEffect(() => {
    if (phase !== "roundResult" || !isHost) return;
    const timeout = setTimeout(() => {
      if (currentRoundRef.current + 1 >= TOTAL_ROUNDS) {
        update(ref(db, statePath(roomCode)), { phase: "gameOver" });
      } else {
        roundResolvedRef.current = false;
        update(ref(db, statePath(roomCode)), {
          phase: "countdown",
          currentRound: currentRoundRef.current + 1,
          roundWinner: null,
          roundPoints: 0,
          roundStartTime: null,
        });
      }
    }, RESULT_DISPLAY_MS);
    return () => clearTimeout(timeout);
  }, [phase, isHost, roomCode]);

  // ─── Round progress animation (drives blur + timer bar) ───
  useEffect(() => {
    if (phase !== "playing" || !roundStartTime) return;
    let raf;
    const animate = () => {
      const elapsed = Date.now() - roundStartTime;
      const fraction = Math.min(1, elapsed / ROUND_DURATION);
      setRoundProgress(fraction);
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

  // ─── Create Room ───
  const createRoom = async () => {
    if (!name.trim()) { setError("Enter your name"); return; }
    const trimmed = name.trim();
    const code = generateCode();
    const seed = seedFromCode(code);
    const order = shuffleArray(LOGOS, seed).slice(0, TOTAL_ROUNDS);

    await set(ref(db, roomPath(code)), {
      state: {
        phase: "lobby",
        host: trimmed,
        currentRound: 0,
        roundWinner: null,
        roundPoints: 0,
        roundStartTime: null,
        seed: seed,
      },
      players: {
        [trimmed]: { guess: "", round: -1, guessTime: 0, correct: false },
      },
      scores: {
        [trimmed]: 0,
      },
    });

    setRoomCode(code);
    setIsHost(true);
    setLogoOrder(order);
    setScores({ [trimmed]: 0 });
    setPlayers([trimmed]);
    setPhase("lobby");
    setInRoom(true);
    setError("");
  };

  // ─── Join Room ───
  const joinRoom = async () => {
    if (!name.trim()) { setError("Enter your name"); return; }
    if (!roomCode.trim() || roomCode.trim().length !== 4) { setError("Enter a 4-letter room code"); return; }
    const trimmed = name.trim();
    const code = roomCode.trim().toUpperCase();

    const stateSnap = await get(ref(db, statePath(code)));
    if (!stateSnap.exists()) { setError("Room not found"); return; }
    const stateData = stateSnap.val();
    if (stateData.phase !== "lobby") { setError("Game already in progress"); return; }

    const playersSnap = await get(ref(db, playersPath(code)));
    const existing = playersSnap.val() || {};
    if (Object.keys(existing).length >= 10) { setError("Room is full"); return; }
    if (existing[trimmed]) { setError("Name already taken"); return; }

    await set(ref(db, playerPath(code, trimmed)), { guess: "", round: -1, guessTime: 0, correct: false });
    await set(ref(db, `${scoresPath(code)}/${trimmed}`), 0);

    const order = shuffleArray(LOGOS, stateData.seed).slice(0, TOTAL_ROUNDS);

    setRoomCode(code);
    setIsHost(false);
    setLogoOrder(order);
    setPhase("lobby");
    setInRoom(true);
    setError("");
  };

  // ─── Start Game (Host) ───
  const startGame = async () => {
    await update(ref(db, statePath(roomCode)), {
      phase: "countdown",
      currentRound: 0,
      roundWinner: null,
      roundPoints: 0,
    });
  };

  // ─── Submit Guess ───
  const submitGuess = async () => {
    if (!guess.trim() || hasGuessed) return;
    const g = guess.trim().toLowerCase();
    setHasGuessed(true);
    setGuess("");

    const currentLogo = logoOrderRef.current[currentRoundRef.current];
    const isCorrect = currentLogo.answers.some((a) => a === g);

    if (isCorrect) {
      setGuessResult("correct");
      await update(ref(db, playerPath(roomCode, name.trim())), {
        guess: g,
        round: currentRoundRef.current,
        guessTime: Date.now(),
        correct: true,
      });
    } else {
      setGuessResult("wrong");
      await update(ref(db, playerPath(roomCode, name.trim())), {
        guess: g,
        round: currentRoundRef.current,
        guessTime: Date.now(),
        correct: false,
      });
    }
  };

  // ─── Derived ───
  const currentLogo = logoOrder[currentRound];
  const sortedScores = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  // ─── RENDER ───
  return (
    <div
      style={{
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
      }}
    >
      {/* Ambient dots */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", opacity: 0.06 }}>
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 4, height: 4, borderRadius: "50%", background: "#8888ff",
              left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`,
            }}
          />
        ))}
      </div>

      {/* ─── JOIN ─── */}
      {phase === "join" && (
        <div style={{ textAlign: "center", maxWidth: 400, width: "100%" }}>
          <div
            style={{
              fontSize: 48, fontWeight: 900, letterSpacing: -2, marginBottom: 4, padding: 50,
              background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}
          >
            LOGO QUIZ
          </div>
          <p style={{ color: "#8888aa", marginBottom: 32, fontSize: 14 }}>Guess the logo before anyone else</p>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={16}
            style={{
              width: "100%", padding: "14px 18px", borderRadius: 12, border: "2px solid #2a2a4a",
              background: "#12122a", color: "#e0e0ff", fontSize: 16, outline: "none", marginBottom: 12,
              fontFamily: "inherit", boxSizing: "border-box",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#7c5cfc")}
            onBlur={(e) => (e.target.style.borderColor = "#2a2a4a")}
          />

          <button
            onClick={createRoom}
            style={{
              width: "100%", padding: "14px 0", borderRadius: 12, border: "none",
              background: "linear-gradient(135deg, #7c5cfc, #6044e0)", color: "#fff",
              fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginBottom: 20,
              letterSpacing: 0.5,
            }}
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
              onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 4))}
              placeholder="ROOM CODE"
              maxLength={4}
              style={{
                flex: 1, padding: "14px 18px", borderRadius: 12, border: "2px solid #2a2a4a",
                background: "#12122a", color: "#e0e0ff", fontSize: 18, outline: "none",
                fontFamily: "inherit", textAlign: "center", letterSpacing: 8,
              }}
              onFocus={(e) => (e.target.style.borderColor = "#ff6eb4")}
              onBlur={(e) => (e.target.style.borderColor = "#2a2a4a")}
            />
            <button
              onClick={joinRoom}
              style={{
                padding: "14px 24px", borderRadius: 12, border: "none",
                background: "linear-gradient(135deg, #ff6eb4, #e0449a)", color: "#fff",
                fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
              }}
            >
              JOIN
            </button>
          </div>

          {error && <p style={{ color: "#ff6eb4", marginTop: 12, fontSize: 13 }}>{error}</p>}
        </div>
      )}

      {/* ─── LOBBY ─── */}
      {phase === "lobby" && (
        <div style={{ textAlign: "center", maxWidth: 420, width: "100%" }}>
          <div style={{ fontSize: 13, color: "#8888aa", marginBottom: 4, letterSpacing: 2, textTransform: "uppercase" }}>
            Room Code
          </div>
          <div
            style={{
              fontSize: 56, fontWeight: 900, letterSpacing: 14,
              background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              marginBottom: 32,  padding: 50,
            }}
          >
            {roomCode}
          </div>

          <div
            style={{
              background: "#12122a", borderRadius: 16, padding: 24,
              border: "1px solid #2a2a4a", marginBottom: 24,
            }}
          >
            <div style={{ fontSize: 12, color: "#8888aa", marginBottom: 16, letterSpacing: 1 }}>
              PLAYERS ({players.length})
            </div>
            {players.map((p, i) => (
              <div
                key={p}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 0",
                  borderBottom: i < players.length - 1 ? "1px solid #1e1e3a" : "none",
                }}
              >
                <div
                  style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: `hsl(${i * 47 + 200}, 70%, 50%)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 700, color: "#fff",
                  }}
                >
                  {p[0].toUpperCase()}
                </div>
                <span style={{ fontWeight: 600, fontSize: 15 }}>{p}</span>
                {i === 0 && (
                  <span
                    style={{
                      marginLeft: "auto", fontSize: 11, color: "#7c5cfc",
                      background: "#1e1e3a", padding: "3px 10px", borderRadius: 20,
                    }}
                  >
                    HOST
                  </span>
                )}
              </div>
            ))}
          </div>

          {isHost ? (
            <button
              onClick={startGame}
              disabled={players.length < 2}
              style={{
                width: "100%", padding: "16px 0", borderRadius: 12, border: "none",
                background: players.length < 2 ? "#2a2a4a" : "linear-gradient(135deg, #7c5cfc, #6044e0)",
                color: players.length < 2 ? "#555" : "#fff",
                fontSize: 16, fontWeight: 700,
                cursor: players.length < 2 ? "not-allowed" : "pointer",
                fontFamily: "inherit",
              }}
            >
              {players.length < 2 ? "WAITING FOR PLAYERS..." : "START GAME"}
            </button>
          ) : (
            <div
              style={{
                padding: "16px 0", borderRadius: 12, border: "2px dashed #2a2a4a",
                color: "#8888aa", fontSize: 14, textAlign: "center",
              }}
            >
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
          <div
            style={{
              fontSize: 120, fontWeight: 900, lineHeight: 1,
              background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              animation: "pulse 1s ease-in-out infinite",
            }}
          >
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
              {Math.max(0, Math.round((ROUND_DURATION / 1000) * (1 - roundProgress)))}s
            </span>
          </div>

          {/* Timer bar */}
          <div style={{ width: "100%", height: 4, background: "#1e1e3a", borderRadius: 2, marginBottom: 24, overflow: "hidden" }}>
            <div
              style={{
                height: "100%", borderRadius: 2,
                background: "linear-gradient(90deg, #7c5cfc, #ff6eb4)",
                width: `${Math.max(0, (1 - roundProgress)) * 100}%`,
              }}
            />
          </div>

          <div
            style={{
              display: "inline-block", borderRadius: 20, padding: 24,
              background: "#12122a", border: "1px solid #2a2a4a", marginBottom: 24,
            }}
          >
            <PixelatedLogo src={currentLogo.url} progress={roundProgress} size={240} />
          </div>

          {!hasGuessed ? (
            <div style={{ display: "flex", gap: 8, maxWidth: 400, margin: "0 auto" }}>
              <input
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitGuess()}
                placeholder="Type your guess..."
                autoFocus
                style={{
                  flex: 1, padding: "14px 18px", borderRadius: 12, border: "2px solid #2a2a4a",
                  background: "#12122a", color: "#e0e0ff", fontSize: 16, outline: "none",
                  fontFamily: "inherit",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#7c5cfc")}
                onBlur={(e) => (e.target.style.borderColor = "#2a2a4a")}
              />
              <button
                onClick={submitGuess}
                style={{
                  padding: "14px 28px", borderRadius: 12, border: "none",
                  background: "linear-gradient(135deg, #7c5cfc, #6044e0)", color: "#fff",
                  fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                GUESS
              </button>
            </div>
          ) : (
            <div
              style={{
                padding: "14px 24px", borderRadius: 12,
                background: guessResult === "correct" ? "rgba(76,175,80,0.15)" : guessResult === "wrong" ? "rgba(255,82,82,0.15)" : "#1e1e3a",
                border: `1px solid ${guessResult === "correct" ? "#4caf50" : guessResult === "wrong" ? "#ff5252" : "#2a2a4a"}`,
                color: guessResult === "correct" ? "#4caf50" : guessResult === "wrong" ? "#ff5252" : "#8888aa",
                fontSize: 14, fontWeight: 600,
              }}
            >
              {guessResult === "correct" ? "✓ Waiting for results..." : guessResult === "wrong" ? "✗ Wrong — locked out this round" : "Guess submitted..."}
            </div>
          )}

          {/* Other players' guesses feed */}
          {otherGuesses.length > 0 && (
            <div style={{ marginTop: 16, maxWidth: 400, margin: "16px auto 0" }}>
              {otherGuesses.map((g, i) => (
                <div
                  key={`${g.name}-${i}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 12px",
                    marginBottom: 4,
                    borderRadius: 8,
                    background: g.correct ? "rgba(76,175,80,0.1)" : "rgba(255,82,82,0.08)",
                    fontSize: 13,
                  }}
                >
                  <span style={{ color: g.correct ? "#4caf50" : "#ff5252", fontWeight: 700, fontSize: 11 }}>
                    {g.correct ? "✓" : "✗"}
                  </span>
                  <span style={{ color: "#8888aa", fontWeight: 600 }}>{g.name}</span>
                  <span style={{ color: "#555" }}>guessed</span>
                  <span style={{ color: g.correct ? "#4caf50" : "#ff5252", fontStyle: "italic" }}>"{g.guess}"</span>
                </div>
              ))}
            </div>
          )}

          {/* Mini scoreboard */}
          <div style={{ marginTop: 24, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            {sortedScores.map(([p, s]) => (
              <div
                key={p}
                style={{
                  padding: "6px 14px", borderRadius: 20, background: "#1e1e3a",
                  fontSize: 12, color: p === name.trim() ? "#7c5cfc" : "#8888aa",
                  fontWeight: p === name.trim() ? 700 : 400,
                  border: p === name.trim() ? "1px solid #7c5cfc33" : "1px solid transparent",
                }}
              >
                {p}: {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── ROUND RESULT ─── */}
      {phase === "roundResult" && currentLogo && (
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              display: "inline-block", borderRadius: 20, padding: 20,
              background: "#12122a", border: "1px solid #2a2a4a", marginBottom: 20,
            }}
          >
            <PixelatedLogo src={currentLogo.url} progress={1} size={180} />
          </div>

          <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4, textTransform: "capitalize" }}>
            {currentLogo.answers[0]}
          </div>

          {roundWinner ? (
            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  display: "inline-block", padding: "12px 32px", borderRadius: 16,
                  background: "linear-gradient(135deg, rgba(124,92,252,0.2), rgba(255,110,180,0.2))",
                  border: "1px solid #7c5cfc44",
                }}
              >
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
          <div
            style={{
              fontSize: 40, fontWeight: 900, marginBottom: 8,
              background: "linear-gradient(135deg, #7c5cfc, #ff6eb4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}
          >
            GAME OVER
          </div>

          <div
            style={{
              background: "#12122a", borderRadius: 16, padding: 24,
              border: "1px solid #2a2a4a", marginTop: 24,
            }}
          >
            {sortedScores.map(([p, s], i) => (
              <div
                key={p}
                style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "14px 0",
                  borderBottom: i < sortedScores.length - 1 ? "1px solid #1e1e3a" : "none",
                }}
              >
                <div
                  style={{
                    width: 32, height: 32, borderRadius: "50%",
                    background: i === 0 ? "linear-gradient(135deg, #ffd700, #ffaa00)" : i === 1 ? "linear-gradient(135deg, #c0c0c0, #999)" : i === 2 ? "linear-gradient(135deg, #cd7f32, #a0522d)" : "#2a2a4a",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 900, color: i < 3 ? "#000" : "#888",
                  }}
                >
                  {i + 1}
                </div>
                <span style={{ fontWeight: 700, fontSize: 16, flex: 1, textAlign: "left" }}>{p}</span>
                <span
                  style={{
                    fontWeight: 800, fontSize: 18,
                    color: i === 0 ? "#ffd700" : "#7c5cfc",
                  }}
                >
                  {s}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              setPhase("join");
              setRoomCode("");
              setName("");
              setScores({});
              setPlayers([]);
              setInRoom(false);
              setIsHost(false);
            }}
            style={{
              marginTop: 24, width: "100%", padding: "16px 0", borderRadius: 12, border: "none",
              background: "linear-gradient(135deg, #7c5cfc, #6044e0)", color: "#fff",
              fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
            }}
          >
            PLAY AGAIN
          </button>
        </div>
      )}
    </div>
  );
}