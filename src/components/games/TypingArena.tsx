"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Trophy, Target,
  RotateCcw, Home, Crown,
  ArrowLeft, User,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

// ─── Languages ─────────────────────────────────────────────
type Language = "python" | "javascript" | "java" | "csharp" | "cpp" | "typescript" | "php" | "sql" | "react" | "kotlin";

const LANGUAGES: { id: Language; label: string; icon: string }[] = [
  { id: "python", label: "Python", icon: "🐍" },
  { id: "javascript", label: "JavaScript", icon: "JS" },
  { id: "java", label: "Java", icon: "☕" },
  { id: "csharp", label: "C#", icon: "CS" },
  { id: "cpp", label: "C++", icon: "++" },
  { id: "typescript", label: "TypeScript", icon: "TS" },
  { id: "php", label: "PHP", icon: "PH" },
  { id: "sql", label: "SQL", icon: "SQ" },
  { id: "react", label: "React", icon: "⚛" },
  { id: "kotlin", label: "Kotlin", icon: "KT" },
];

// ─── Word Lists ───────────────────────────────────────────
const BEGINNER_WORDS = [
  "the","code","data","loop","byte","file","web","app","run","git",
  "api","css","dom","sql","bug","fix","key","log","map","set",
  "int","var","let","new","old","big","hot","far","top","end",
];

const LANGUAGE_WORDS: Record<Language, string[]> = {
  python: [
    "def","return","import","from","class","self","None","True","False",
    "if","elif","else","for","while","in","not","and","or","is","lambda",
    "try","except","finally","raise","with","as","pass","yield","async",
    "await","print","len","range","dict","list","tuple","set","str","int",
    "float","bool","input","open","read","write","close","import","global",
    "nonlocal","break","continue","assert","del","map","filter","reduce",
    "enumerate","zip","sorted","reversed","super","property","staticmethod",
    "dataclass","__init__","__str__","__repr__","__call__","decorator",
    "generator","iterator","coroutine","list","dict","numpy","pandas",
    "append","sort","reverse","keys","values","items","pop","remove",
  ],
  javascript: [
    "function","const","let","var","if","else","for","while","do","switch",
    "case","break","continue","return","typeof","instanceof","void","this",
    "class","constructor","extends","super","static","get","set","async",
    "await","Promise","then","catch","finally","try","throw","export",
    "import","from","default","new","delete","in","of","map","filter",
    "reduce","forEach","some","every","find","includes","push","pop",
    "shift","unshift","slice","splice","split","join","concat","indexOf",
    "length","prototype","call","bind","apply","spread","rest","yield",
    "generator","symbol","weakMap","weakSet","proxy","reflect","Math",
    "JSON","parse","stringify","Array","Object","Symbol","Set","Map",
    "document","window","console","log","error","warn","querySelector",
    "addEventListener","preventDefault","stopPropagation","fetch","then",
  ],
  java: [
    "public","private","protected","static","void","class","interface",
    "abstract","final","extends","implements","import","package","new",
    "this","super","return","if","else","for","while","do","switch",
    "case","break","continue","try","catch","finally","throw","throws",
    "boolean","int","long","double","float","char","byte","short",
    "String","List","ArrayList","Map","HashMap","Set","HashSet",
    "Integer","Double","Boolean","Object","null","true","false",
    "synchronized","volatile","transient","native","strictfp","assert",
    "enum","record","sealed","permits","var","yield","instanceof",
    "System","out","println","print","main","args","Override","Deprecated",
    "SuppressWarnings","FunctionalInterface","Stream","collect","Optional",
    "forEach","filter","map","reduce","sorted","collectors","toList",
  ],
  csharp: [
    "public","private","protected","internal","static","void","class",
    "interface","abstract","sealed","virtual","override","base","this",
    "readonly","const","readonly","event","delegate","enum","struct",
    "record","init","required","file","partial","async","await","var",
    "new","return","if","else","for","foreach","while","do","switch",
    "case","break","continue","try","catch","finally","throw","using",
    "namespace","class","int","string","bool","double","float","long",
    "object","var","dynamic","null","true","false","get","set","value",
    "int","float","double","decimal","DateTime","TimeSpan","Guid","Task",
    "Console","WriteLine","Write","ReadLine","LINQ","Select","Where",
    "OrderBy","GroupBy","ToList","FirstOrDefault","Any","All","Count",
    "StringBuilder","ArrayList","Dictionary","List","IEnumerable","IQueryable",
  ],
  cpp: [
    "int","float","double","char","bool","void","auto","const","static",
    "unsigned","signed","long","short","class","struct","union","enum",
    "public","private","protected","virtual","override","final","explicit",
    "mutable","volatile","friend","using","namespace","template","typename",
    "if","else","for","while","do","switch","case","break","continue",
    "return","new","delete","this","throw","try","catch","include","define",
    "sizeof","typedef","constexpr","noexcept","nullptr","true","false",
    "shared_ptr","unique_ptr","weak_ptr","vector","map","set","string",
    "cout","cin","endl","printf","scanf","malloc","free","calloc","realloc",
    "iterator","begin","end","push_back","pop_back","insert","erase","find",
    "sort","reverse","accumulate","lambda","auto","decltype","static_assert",
    "inline","extern","register","thread_local","atomic","mutex","lock_guard",
  ],
  typescript: [
    "interface","type","enum","class","abstract","implements","extends",
    "public","private","protected","readonly","static","const","let","var",
    "function","return","if","else","for","while","do","switch","case",
    "break","continue","try","catch","finally","throw","async","await",
    "Promise","then","new","this","super","typeof","keyof","in","as",
    "unknown","any","never","void","null","undefined","true","false",
    "string","number","boolean","symbol","bigint","object","Array","Tuple",
    "Record","Partial","Required","Readonly","Pick","Omit","Exclude",
    "Extract","NonNullable","ReturnType","Parameters","Awaited","infer",
    "generics","extends","satisfies","asserts","is","declare","module",
    "namespace","export","import","from","default","type","decorator",
    "string","number","boolean","bigint","symbol","null","undefined",
  ],
  php: [
    "echo","print","die","exit","include","require","once","function",
    "return","if","else","elseif","for","foreach","while","do","switch",
    "case","break","continue","class","new","this","self","parent",
    "public","private","protected","static","abstract","final","interface",
    "implements","extends","trait","use","namespace","declare","strict_types",
    "int","float","string","bool","array","object","null","void","mixed",
    "true","false","isset","empty","unset","defined","define","const",
    "global","static","clone","instanceof","throw","try","catch","finally",
    "array","list","foreach","as","match","fn","yield","from","throw",
    "readonly","enum","value","case","default","and","or","xor","var_dump",
    "print_r","explode","implode","strlen","substr","strpos","str_replace",
    "json_encode","json_decode","array_merge","array_map","array_filter",
    "array_push","array_pop","array_shift","array_unshift","count","sort",
  ],
  sql: [
    "SELECT","FROM","WHERE","INSERT","INTO","VALUES","UPDATE","SET",
    "DELETE","CREATE","TABLE","ALTER","DROP","INDEX","VIEW","GRANT",
    "REVOKE","COMMIT","ROLLBACK","SAVEPOINT","TRIGGER","CURSOR","EXISTS",
    "UNION","INTERSECT","EXCEPT","JOIN","INNER","LEFT","RIGHT","OUTER",
    "CROSS","NATURAL","ON","AND","OR","NOT","IN","BETWEEN","LIKE","IS",
    "NULL","AS","DISTINCT","ALL","ANY","SOME","GROUP","BY","HAVING",
    "ORDER","ASC","DESC","LIMIT","OFFSET","FETCH","NEXT","ROWS","ONLY",
    "COUNT","SUM","AVG","MAX","MIN","COALESCE","NULLIF","CAST","CONVERT",
    "SUBSTRING","UPPER","LOWER","LENGTH","TRIM","REPLACE","CONCAT",
    "ROW_NUMBER","RANK","DENSE_RANK","LEAD","LAG","FIRST_VALUE","LAST_VALUE",
    "CASE","WHEN","THEN","ELSE","END","BEGIN","COMMIT","ROLLBACK",
    "PRIMARY","KEY","FOREIGN","REFERENCES","CONSTRAINT","UNIQUE","CHECK",
    "DEFAULT","AUTO_INCREMENT","SERIAL","IDENTITY","SEQUENCE","SCHEMA",
    "DATABASE","USE","SHOW","DESCRIBE","EXPLAIN","ANALYZE","OPTIMIZE",
  ],
  react: [
    "useState","useEffect","useContext","useReducer","useCallback",
    "useMemo","useRef","useImperativeHandle","useLayoutEffect",
    "useDebugValue","useTransition","useDeferredValue","useId",
    "useSyncExternalStore","useInsertionEffect","createContext",
    "createRef","forwardRef","memo","Fragment","StrictMode",
    "Suspense","lazy","startTransition","use","cache",
    "Component","PureComponent","render","componentDidMount",
    "componentDidUpdate","componentWillUnmount","shouldComponentUpdate",
    "getDerivedStateFromProps","getSnapshotBeforeUpdate","setState",
    "forceUpdate","defaultProps","displayName","propTypes","children",
    "key","ref","dangerouslySetInnerHTML","onClick","onChange",
    "onSubmit","onFocus","onBlur","onKeyDown","onKeyUp",
    "useEffect","useState","useRef","useMemo","useCallback",
    "useContext","useReducer","useLayoutEffect","useDebugValue",
    "createContext","useContext","Provider","Consumer","props",
    "state","return","export","default","import","from","function",
    "Arrow","function","const","let","return","jsx","tsx",
    "render","hydrate","createRoot","hydrateRoot","createPortal",
    "flushSync","findDOMNode","unmountComponentAtNode",
    "act","isValidElement","cloneElement","createElement","Children",
  ],
  kotlin: [
    "fun","val","var","class","object","companion","init","constructor",
    "interface","abstract","open","final","override","private","protected",
    "public","internal","sealed","data","enum","annotation","inner",
    "inline","infix","tailrec","operator","suspend","coroutine","launch",
    "async","await","import","package","return","if","else","when",
    "for","while","do","try","catch","finally","throw","elvis",
    "null","true","false","is","!is","as","as?","in","!in","until",
    "step","downTo","by","delegate","lazy","lateinit","companion",
    "nullable","nonnull","let","apply","also","run","with","takeIf",
    "takeUnless","repeat","require","check","assert","TODO",
    "String","Int","Double","Float","Long","Boolean","List","MutableList",
    "ArrayList","Map","MutableMap","HashMap","Set","MutableSet",
    "HashSet","Pair","Triple","Array","ByteArray","IntArray",
    "forEach","map","filter","reduce","fold","sorted","groupBy",
    "flatMap","distinct","any","all","none","count","first","last",
    "single","find","indexOf","contains","elementAt","partition",
    "chunked","windowed","zip","unzip","associate","plus","minus",
    "print","println","readLine","toString","toInt","toDouble",
  ],
};

// ─── Types ────────────────────────────────────────────────
type Mode = "beginner" | "coding" | "advanced";
type Phase = "menu" | "playing" | "gameover";

interface Enemy {
  id: number; word: string; x: number; y: number;
  vx: number; vy: number; typed: number; alive: boolean;
}
interface Laser { sx: number; sy: number; tx: number; ty: number; progress: number; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; }
interface Boom { particles: Particle[]; }
interface FloatingText { x: number; y: number; text: string; color: string; life: number; }
interface Star { x: number; y: number; size: number; brightness: number; twinkleSpeed: number; }
interface WaveAnnounce { text: string; timer: number; total: number; isFinal: boolean; }
interface LeaderboardEntry { id: string; emailadd: string; language: string; points: number; }

interface GameState {
  phase: Phase; mode: Mode; language: Language; score: number; level: number; xp: number; xpMax: number;
  wave: number; waveEnemiesLeft: number; difficulty: number;
  enemies: Enemy[]; lasers: Laser[]; booms: Boom[]; floatingTexts: FloatingText[];
  shipX: number; shipY: number; currentInput: string; targetedEnemyId: number | null;
  totalTyped: number; correctTyped: number; destroyed: number;
  combo: number; maxCombo: number; multiplier: number;
  lastTime: number; spawnTimer: number; shakeTimer: number; shakeIntensity: number;
  wpmStartTime: number; wpmWordsTyped: number;
  waveAnnounce: WaveAnnounce | null;
  waveCountdown: { timer: number; total: number } | null;
}

const RANKS = [
  { level: 1, title: "Rookie Typist", color: "#94a3b8" },
  { level: 5, title: "Key Apprentice", color: "#60a5fa" },
  { level: 10, title: "Code Warrior", color: "#a78bfa" },
  { level: 20, title: "Syntax Master", color: "#f472b6" },
  { level: 35, title: "Debug Legend", color: "#fbbf24" },
  { level: 50, title: "Typing God", color: "#f97316" },
];

function getRank(level: number) {
  let rank = RANKS[0];
  for (const r of RANKS) { if (level >= r.level) rank = r; }
  return rank;
}

const MODES = [
  { id: "beginner" as Mode, label: "BEGINNER", desc: "Short general words" },
  { id: "coding" as Mode, label: "CODING", desc: "Language keywords" },
  { id: "advanced" as Mode, label: "ADVANCED", desc: "Complex terms" },
];

const MAX_WAVES: Record<Mode, number> = {
  beginner: 8,
  coding: 14,
  advanced: 20,
};

// ─── Component ────────────────────────────────────────────
interface TypingArenaProps {
  initialLanguage: string;
  initialMode: string;
}

export default function TypingArena({ initialLanguage, initialMode }: TypingArenaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const animRef = useRef<number>(0);
  const gameRef = useRef<GameState>({} as GameState);
  const starsRef = useRef<Star[]>([]);
  const initDone = useRef(false);

  const [phase, setPhase] = useState<Phase>("playing");
  const [mode] = useState<Mode>(initialMode as Mode);
  const [language] = useState<Language>(initialLanguage as Language);
  const [typedText, setTypedText] = useState("");

  const [hudScore, setHudScore] = useState(0);
  const [hudLevel, setHudLevel] = useState(1);
  const [hudXp, setHudXp] = useState(0);
  const [hudXpMax, setHudXpMax] = useState(200);
  const [hudWave, setHudWave] = useState(1);
  const [hudWpm, setHudWpm] = useState(0);
  const [hudCombo, setHudCombo] = useState(0);
  const [hudMultiplier, setHudMultiplier] = useState(1);
  const [hudAccuracy, setHudAccuracy] = useState(100);
  const [hudDestroyed, setHudDestroyed] = useState(0);
  const [hudMistakes, setHudMistakes] = useState(0);
  const [screenShake, setScreenShake] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const { user } = useAuth();
  const [scoreSaved, setScoreSaved] = useState(false);
  const [standings, setStandings] = useState<LeaderboardEntry[]>([]);
  const standingsLoadingRef = useRef(false);

  useEffect(() => {
    if (standingsLoadingRef.current) return;
    standingsLoadingRef.current = true;
    fetch(`/api/leaderboard?difficulty=${mode}&language=${language}`)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setStandings(data.slice(0, 5)))
      .catch(() => {})
      .finally(() => { standingsLoadingRef.current = false; });
  }, [mode, language]);

  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "not-beaten" | "error" | null>(null);

  useEffect(() => {
    if (phase !== "gameover" || !user?.email || scoreSaved) return;
    const g = gameRef.current;
    if (g.score <= 0) { setSaveStatus("saved"); setScoreSaved(true); return; }
    setSaveStatus("saving");
    fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        difficulty: mode,
        language: language,
        email: user.email,
        points: g.score,
      }),
    }).then((r) => r.json()).then((d) => {
      if (d.saved) { setSaveStatus("saved"); setScoreSaved(true); }
      else { setSaveStatus("not-beaten"); setScoreSaved(true); }
    }).catch(() => { setSaveStatus("error"); setScoreSaved(true); });
  }, [phase, user, mode, language, scoreSaved]);

  const initGame = useCallback((m: Mode, lang: Language) => {
    const g: GameState = {
      phase: "playing", mode: m, language: lang,
      score: 0, level: 1, xp: 0, xpMax: 200,
      wave: 1, waveEnemiesLeft: 5, difficulty: 1,
      enemies: [], lasers: [], booms: [], floatingTexts: [],
      shipX: 0, shipY: 0,
      currentInput: "", targetedEnemyId: null,
      totalTyped: 0, correctTyped: 0, destroyed: 0,
      combo: 0, maxCombo: 0, multiplier: 1,
      lastTime: performance.now(), spawnTimer: 1,
      shakeTimer: 0, shakeIntensity: 0,
      wpmStartTime: performance.now(), wpmWordsTyped: 0,
      waveAnnounce: null,
      waveCountdown: { timer: 3.5, total: 3.5 },
    };
    gameRef.current = g;
    starsRef.current = [];
    setPhase("playing"); setTypedText("");
    setHudScore(0); setHudLevel(1); setHudXp(0); setHudXpMax(200);
    setHudWave(1); setHudWpm(0); setHudCombo(0); setHudMultiplier(1);
    setHudAccuracy(100); setHudDestroyed(0); setHudMistakes(0);
    setScoreSaved(false);
  }, []);

  const initStars = (w: number, h: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < 130; i++) {
      stars.push({
        x: Math.random() * w, y: Math.random() * h,
        size: Math.random() * 0.8 + 0.2,
        brightness: 0.1 + Math.random() * 0.35,
        twinkleSpeed: 0.5 + Math.random() * 2,
      });
    }
    starsRef.current = stars;
  };

  const getWord = () => {
    const m = gameRef.current.mode;
    const lang = gameRef.current.language;
    if (m === "beginner") {
      return BEGINNER_WORDS[Math.floor(Math.random() * BEGINNER_WORDS.length)];
    }
    const words = LANGUAGE_WORDS[lang];
    return words[Math.floor(Math.random() * words.length)];
  };

  const spawnEnemy = (cw: number, ch: number) => {
    const g = gameRef.current;
    const word = getWord();
    const margin = 130;
    const x = margin + Math.random() * (cw - margin * 2);
    const baseSpeed = g.mode === "beginner" ? 0.3 : g.mode === "coding" ? 0.45 : 0.6;
    const speed = baseSpeed + g.difficulty * 0.04 + Math.random() * 0.15;

    // Angle toward ship with slight randomness
    const targetX = g.shipX + (Math.random() - 0.5) * 60;
    const dx = targetX - x;
    const dist = Math.sqrt(dx * dx + ch * ch);
    const vx = (dx / dist) * speed * 1.2;
    const vy = speed;

    g.enemies.push({
      id: Date.now() + Math.random(), word, x, y: -30,
      vx, vy,
      typed: 0, alive: true,
    });
    g.waveEnemiesLeft--;
  };

  // ─── Game Loop ──────────────────────────────────────────
  const gameLoop = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const g = gameRef.current;
    if (g.phase !== "playing") return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    if (!pausedRef.current) {
      const dt = Math.min((timestamp - g.lastTime) / 1000, 0.05);
      g.lastTime = timestamp;
      g.shipX = w / 2;
      g.shipY = h * 0.88;

      if (g.shakeTimer > 0) g.shakeTimer -= dt;

      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0 && g.waveEnemiesLeft > 0 && !g.waveAnnounce && !g.waveCountdown) {
        spawnEnemy(w, h);
        g.spawnTimer = g.mode === "beginner" ? 2.0 : g.mode === "coding" ? 1.5 : 1.2;
      }
      if (g.waveEnemiesLeft <= 0 && g.enemies.length === 0 && !g.waveAnnounce) {
        const maxWaves = MAX_WAVES[g.mode];
        if (g.wave >= maxWaves) {
          g.phase = "gameover";
          setPhase("gameover");
          return;
        }
        g.wave++;
        g.waveEnemiesLeft = 4 + g.wave * 2;
        g.difficulty += 0.5;
        g.spawnTimer = 2;
        const isFinal = g.wave >= maxWaves;
        g.waveAnnounce = {
          text: isFinal ? "FINAL WAVE — Last Stand!" : `Wave ${g.wave} — Prepare!`,
          timer: isFinal ? 2.5 : 2.0,
          total: isFinal ? 2.5 : 2.0,
          isFinal,
        };
      }

      if (g.waveAnnounce) {
        g.waveAnnounce.timer -= dt;
        if (g.waveAnnounce.timer <= 0) g.waveAnnounce = null;
      }

      if (g.waveCountdown) {
        g.waveCountdown.timer -= dt;
        if (g.waveCountdown.timer <= 0) g.waveCountdown = null;
      }

      for (const e of g.enemies) {
        if (!e.alive) continue;
        e.x += e.vx * dt * 60;
        e.y += e.vy * dt * 60;

        // Enemy reached the ship
        if (e.y > g.shipY + 12) {
          e.alive = false; g.combo = 0; g.multiplier = 1;
          g.shakeTimer = 0.2; g.shakeIntensity = 4;

          // Smoke effect on hit
          const smokeColors = ["#334", "#445", "#556", "#223", "#112"];
          const smoke: Particle[] = [];
          for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 0.5 + Math.random() * 1.5;
            smoke.push({
              x: e.x, y: e.y,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 0.5,
              life: 0.8 + Math.random() * 0.6,
              color: smokeColors[Math.floor(Math.random() * smokeColors.length)],
            });
          }
          g.booms.push({ particles: smoke });
        }
      }
      g.enemies = g.enemies.filter((e) => e.alive);

      for (const l of g.lasers) l.progress += dt * 10;
      g.lasers = g.lasers.filter((l) => l.progress < 1);

      for (const b of g.booms) {
        for (const p of b.particles) {
          p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
          p.life -= dt * 2.5; p.vx *= 0.97; p.vy *= 0.97;
        }
      }
      g.booms = g.booms.filter((b) => b.particles.some((p) => p.life > 0));

      for (const ft of g.floatingTexts) { ft.y -= dt * 40; ft.life -= dt; }
      g.floatingTexts = g.floatingTexts.filter((ft) => ft.life > 0);

      const elapsed = (timestamp - g.wpmStartTime) / 60000;
      const wpm = elapsed > 0 ? Math.round((g.wpmWordsTyped / 5) / elapsed) : 0;
      const accuracy = g.totalTyped > 0 ? Math.round((g.correctTyped / g.totalTyped) * 100) : 100;

      setHudScore(g.score); setHudLevel(g.level); setHudXp(g.xp); setHudXpMax(g.xpMax);
      setHudWave(g.wave); setHudWpm(wpm); setHudCombo(g.combo); setHudMultiplier(g.multiplier);
      setHudAccuracy(accuracy); setHudDestroyed(g.destroyed); setHudMistakes(g.totalTyped - g.correctTyped);
      setScreenShake(g.shakeTimer > 0);
    }

    // ─── RENDER ──────────────────────────────────────
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (g.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * g.shakeIntensity, (Math.random() - 0.5) * g.shakeIntensity);
    }

    // Background
    ctx.fillStyle = "#080c14";
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = "rgba(255,255,255,0.012)";
    ctx.lineWidth = 0.5;
    const gridSize = 50;
    for (let x = 0; x < w; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // Stars
    for (const s of starsRef.current) {
      const twinkle = 0.5 + Math.sin(timestamp / 1000 * s.twinkleSpeed) * 0.5;
      ctx.globalAlpha = s.brightness * twinkle;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // ─── Enemies ─────────────────────────────────────
    const targeted = g.enemies.find((e) => e.id === g.targetedEnemyId);
    for (const e of g.enemies) {
      if (!e.alive) continue;
      const word = e.word;
      const typed = word.slice(0, e.typed);
      const remaining = word.slice(e.typed);
      const isTarget = targeted && targeted.id === e.id;

      ctx.font = "bold 14px 'Courier New', monospace";
      const tw = ctx.measureText(word).width;
      const boxW = tw + 18;
      const boxH = 28;

      ctx.fillStyle = isTarget ? "rgba(0,255,255,0.06)" : "rgba(255,255,255,0.03)";
      ctx.strokeStyle = isTarget ? "rgba(0,255,255,0.2)" : "rgba(255,255,255,0.06)";
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.roundRect(e.x - boxW / 2, e.y - boxH / 2, boxW, boxH, 4); ctx.fill(); ctx.stroke();

      if (typed.length > 0) {
        ctx.textAlign = "left";
        ctx.fillStyle = isTarget ? "#00ffff" : "#00aaaa";
        ctx.fillText(typed, e.x - tw / 2, e.y + 5);
        const typedW = ctx.measureText(typed).width;
        ctx.fillStyle = isTarget ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.35)";
        ctx.fillText(remaining, e.x - tw / 2 + typedW, e.y + 5);
      } else {
        ctx.fillStyle = isTarget ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)";
        ctx.textAlign = "center";
        ctx.fillText(word, e.x, e.y + 5);
      }

      const hp = (word.length - e.typed) / word.length;
      const barW = boxW - 8;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(e.x - barW / 2, e.y + boxH / 2 - 5, barW, 2.5);
      ctx.fillStyle = isTarget ? "#ff6644" : "#cc4422";
      ctx.fillRect(e.x - barW / 2, e.y + boxH / 2 - 5, barW * hp, 2.5);
    }

    // ─── Lasers ──────────────────────────────────────
    for (const l of g.lasers) {
      const t = Math.min(l.progress, 1);
      const cx = l.sx + (l.tx - l.sx) * t;
      const cy = l.sy + (l.ty - l.sy) * t;
      const tailT = Math.max(t - 0.4, 0);
      const tx2 = l.sx + (l.tx - l.sx) * tailT;
      const ty2 = l.sy + (l.ty - l.sy) * tailT;
      const grad = ctx.createLinearGradient(tx2, ty2, cx, cy);
      grad.addColorStop(0, "rgba(0,255,255,0)");
      grad.addColorStop(0.6, "rgba(0,255,255,0.9)");
      grad.addColorStop(1, "rgba(200,255,255,1)");
      ctx.strokeStyle = grad; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(tx2, ty2); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.strokeStyle = "rgba(0,255,255,0.08)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tx2, ty2); ctx.lineTo(cx, cy); ctx.stroke();
    }

    // ─── Explosions ──────────────────────────────────
    for (const b of g.booms) {
      for (const p of b.particles) {
        if (p.life <= 0) continue;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1 + p.life * 2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = p.color; ctx.shadowBlur = 5;
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }

    // ─── Floating texts ──────────────────────────────
    for (const ft of g.floatingTexts) {
      ctx.globalAlpha = Math.max(ft.life / 1.5, 0);
      ctx.font = "bold 12px 'Courier New', monospace";
      ctx.fillStyle = ft.color; ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    // ─── Ship ────────────────────────────────────────
    const sx = g.shipX; const sy = g.shipY;
    const fl = Math.sin(timestamp / 600) * 1.5;

    // Engine glow
    const eg = ctx.createRadialGradient(sx, sy + 18, 1, sx, sy + 18, 16);
    eg.addColorStop(0, "rgba(0,200,255,0.25)"); eg.addColorStop(1, "rgba(0,200,255,0)");
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(sx, sy + 18, 16, 0, Math.PI * 2); ctx.fill();

    // Flames (pixel art style)
    const drawPixelRect = (px: number, py: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(sx + px), Math.round(sy + py + fl), w, h);
    };
    // Center flame
    drawPixelRect(-2, 14, 4, 6, "#ffaa00");
    drawPixelRect(-1, 18, 2, 4, "#ffcc44");
    // Left flame
    drawPixelRect(-8, 15, 3, 4, "#ff8800");
    drawPixelRect(-7, 18, 2, 3, "#ffaa00");
    // Right flame
    drawPixelRect(5, 15, 3, 4, "#ff8800");
    drawPixelRect(5, 18, 2, 3, "#ffaa00");

    // Main body (gray center column)
    drawPixelRect(-3, -14, 6, 2, "#7788aa");
    drawPixelRect(-4, -12, 8, 4, "#8899aa");
    drawPixelRect(-4, -8, 8, 4, "#8899aa");
    drawPixelRect(-4, -4, 8, 4, "#8899aa");
    drawPixelRect(-4, 0, 8, 4, "#8899aa");
    drawPixelRect(-3, 4, 6, 4, "#8899aa");
    drawPixelRect(-3, 8, 6, 6, "#7788aa");

    // Main window (large blue square)
    drawPixelRect(-2, -10, 4, 4, "#00ccff");
    drawPixelRect(-1, -9, 2, 2, "#00eeff");

    // Dark window border
    drawPixelRect(-3, -11, 6, 1, "#1a1a40");
    drawPixelRect(-3, -6, 6, 1, "#1a1a40");
    drawPixelRect(-3, -10, 1, 4, "#1a1a40");
    drawPixelRect(2, -10, 1, 4, "#1a1a40");

    // Side pods (left)
    drawPixelRect(-10, -8, 6, 2, "#ccddcc");
    drawPixelRect(-10, -6, 6, 6, "#dddedd");
    drawPixelRect(-10, 0, 6, 6, "#dddedd");
    drawPixelRect(-10, 6, 6, 2, "#ccddcc");
    // Left pod cross window
    drawPixelRect(-9, -4, 4, 1, "#00ccff");
    drawPixelRect(-8, -5, 2, 3, "#00ccff");
    drawPixelRect(-9, 0, 4, 1, "#00ccff");
    drawPixelRect(-8, -1, 2, 3, "#00ccff");
    // Left pod dark border
    drawPixelRect(-11, -8, 1, 16, "#1a1a40");
    drawPixelRect(-10, -8, 1, 2, "#1a1a40");
    drawPixelRect(-4, -8, 1, 2, "#1a1a40");
    drawPixelRect(-4, 6, 1, 2, "#1a1a40");
    drawPixelRect(-10, 6, 1, 2, "#1a1a40");

    // Side pods (right)
    drawPixelRect(4, -8, 6, 2, "#ccddcc");
    drawPixelRect(4, -6, 6, 6, "#dddedd");
    drawPixelRect(4, 0, 6, 6, "#dddedd");
    drawPixelRect(4, 6, 6, 2, "#ccddcc");
    // Right pod cross window
    drawPixelRect(5, -4, 4, 1, "#00ccff");
    drawPixelRect(6, -5, 2, 3, "#00ccff");
    drawPixelRect(5, 0, 4, 1, "#00ccff");
    drawPixelRect(6, -1, 2, 3, "#00ccff");
    // Right pod dark border
    drawPixelRect(10, -8, 1, 16, "#1a1a40");
    drawPixelRect(4, -8, 1, 2, "#1a1a40");
    drawPixelRect(9, -8, 1, 2, "#1a1a40");
    drawPixelRect(9, 6, 1, 2, "#1a1a40");
    drawPixelRect(4, 6, 1, 2, "#1a1a40");

    // Top antennas (dark blue)
    drawPixelRect(-6, -18, 2, 6, "#2a1a4a");
    drawPixelRect(4, -18, 2, 6, "#2a1a4a");
    drawPixelRect(-5, -12, 4, 2, "#2a1a4a");
    drawPixelRect(1, -12, 4, 2, "#2a1a4a");

    // Top point
    drawPixelRect(-1, -16, 2, 4, "#7788aa");

    // ─── Typed text preview ──────────────────────────
    if (g.currentInput.length > 0) {
      const textY = sy - 38;
      ctx.font = "bold 28px 'Courier New', monospace"; ctx.textAlign = "center";
      ctx.shadowColor = "#00ffff"; ctx.shadowBlur = 30;
      ctx.fillStyle = "rgba(0,255,255,0.1)"; ctx.fillText(g.currentInput, sx, textY);
      ctx.shadowBlur = 14; ctx.fillStyle = "rgba(0,255,255,0.3)"; ctx.fillText(g.currentInput, sx, textY);
      ctx.shadowBlur = 7; ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillText(g.currentInput, sx, textY);
      ctx.shadowBlur = 0;
      const textW = ctx.measureText(g.currentInput).width;
      ctx.strokeStyle = "rgba(0,255,255,0.4)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx + textW / 2 + 5, textY - 14); ctx.lineTo(sx + textW / 2 + 5, textY + 5); ctx.stroke();
    }

    // ─── Wave Announcement / Countdown ──────────────
    const getCountdownDisplay = (timer: number, total: number) => {
      const t = timer / total * 3.5;
      if (t > 2.5) return { text: "3", color: "#00ffff" };
      if (t > 1.5) return { text: "2", color: "#00ffff" };
      if (t > 0.5) return { text: "1", color: "#00ffff" };
      return { text: "GO!", color: "#00ff88" };
    };

    if (g.waveCountdown) {
      const display = getCountdownDisplay(g.waveCountdown.timer, g.waveCountdown.total);
      ctx.globalAlpha = 1;
      ctx.font = "bold 48px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = display.color;
      ctx.shadowColor = display.color;
      ctx.shadowBlur = 30;
      ctx.fillText(display.text, w / 2, 18);
      ctx.shadowBlur = 0;
      ctx.textBaseline = "alphabetic";
    }

    if (g.waveAnnounce) {
      const progress = 1 - g.waveAnnounce.timer / g.waveAnnounce.total;
      let alpha = 1;
      if (progress < 0.15) alpha = progress / 0.15;
      else if (progress > 0.75) alpha = (1 - progress) / 0.25;
      ctx.globalAlpha = Math.max(alpha, 0);
      ctx.font = g.waveAnnounce.isFinal ? "bold 22px 'Courier New', monospace" : "bold 26px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = g.waveAnnounce.isFinal ? "#ff4444" : "#00ffff";
      ctx.shadowColor = g.waveAnnounce.isFinal ? "#ff4444" : "#00ffff";
      ctx.shadowBlur = 20;
      ctx.fillText(g.waveAnnounce.text, w / 2, 18);
      ctx.shadowBlur = 0;
      ctx.textBaseline = "alphabetic";
      ctx.globalAlpha = 1;
    }

    animRef.current = requestAnimationFrame(gameLoop);
  }, []);

  const togglePause = useCallback(() => {
    if (gameRef.current.phase !== "playing") return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    if (!pausedRef.current) {
      gameRef.current.lastTime = performance.now();
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, []);

  const endGame = useCallback(() => {
    const g = gameRef.current;
    g.phase = "gameover";
    pausedRef.current = false;
    setPaused(false);
    setPhase("gameover");
  }, []);

  const destroyEnemy = (enemy: Enemy) => {
    const g = gameRef.current;
    enemy.alive = false; g.destroyed++; g.combo++;
    if (g.combo > g.maxCombo) g.maxCombo = g.combo;
    const points = g.mode === "beginner" ? 1 : g.mode === "coding" ? 2 : 3;
    g.score += points; g.xp += points; g.wpmWordsTyped++;
    while (g.xp >= g.xpMax) { g.xp -= g.xpMax; g.level++; g.xpMax += 200; g.difficulty++; }

    const colors = ["#00ffff", "#00ff88", "#88ffff", "#ffffff"];
    const particles: Particle[] = [];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10; const spd = 1 + Math.random() * 2.5;
      particles.push({ x: enemy.x, y: enemy.y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, life: 1, color: colors[Math.floor(Math.random() * colors.length)] });
    }
    g.booms.push({ particles });
    g.floatingTexts.push({ x: enemy.x, y: enemy.y - 10, text: `+${points}`, color: "#00ff88", life: 1.5 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const g = gameRef.current;
    if (g.phase !== "playing" || pausedRef.current) return;

    // Power-up shortcuts
    if (e.key === "Escape") { g.phase = "gameover"; setPhase("gameover"); return; }
    if (e.key === "Backspace") {
      if (g.currentInput.length > 0) {
        g.currentInput = g.currentInput.slice(0, -1); setTypedText(g.currentInput);
        if (g.currentInput.length === 0) { g.targetedEnemyId = null; }
        else { const match = g.enemies.find((en) => en.word.toLowerCase().startsWith(g.currentInput.toLowerCase())); g.targetedEnemyId = match ? match.id : null; }
      }
      return;
    }
    if (e.key.length !== 1) return;

    const newInput = g.currentInput + e.key;
    g.currentInput = newInput; g.totalTyped++; setTypedText(newInput);
    const lowerInput = newInput.toLowerCase();

    let match = g.enemies.find((en) => en.id === g.targetedEnemyId && en.word.toLowerCase().startsWith(lowerInput));
    if (!match) match = g.enemies.find((en) => en.word.toLowerCase().startsWith(lowerInput));

    if (match) {
      g.targetedEnemyId = match.id; match.typed = lowerInput.length; g.correctTyped++;
      g.lasers.push({ sx: g.shipX, sy: g.shipY, tx: match.x, ty: match.y, progress: 0 });
      if (lowerInput === match.word.toLowerCase()) {
        destroyEnemy(match); g.currentInput = ""; g.targetedEnemyId = null; setTypedText("");
      }
    } else {
      g.shakeTimer = 0.1; g.shakeIntensity = 2; g.combo = 0; g.multiplier = 1;
      g.score = Math.max(0, g.score - 1);
      g.currentInput = ""; g.targetedEnemyId = null; setTypedText("");
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current; const container = containerRef.current;
    if (!canvas || !container || phase !== "playing") return;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      gameRef.current.shipX = rect.width / 2; gameRef.current.shipY = rect.height * 0.88;
      if (starsRef.current.length === 0) initStars(rect.width, rect.height);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [phase]);

  useEffect(() => {
    if (phase === "playing") { gameRef.current.lastTime = performance.now(); animRef.current = requestAnimationFrame(gameLoop); }
    return () => cancelAnimationFrame(animRef.current);
  }, [phase, gameLoop]);

  useEffect(() => { if (phase === "playing") inputRef.current?.focus(); }, [phase]);

  // Auto-pause on tab switch or window blur
  useEffect(() => {
    if (phase !== "playing") return;
    const handleVisibility = () => { if (document.hidden && !pausedRef.current) togglePause(); };
    const handleBlur = () => { if (!pausedRef.current) togglePause(); };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [phase, togglePause]);

  // Initialize game on mount
  useEffect(() => {
    if (!initDone.current) {
      initDone.current = true;
      initGame(mode, language);
    }
  }, [mode, language, initGame]);

  const rank = getRank(hudLevel);

  // ─── Game Over ──────────────────────────────────────────
  if (phase === "gameover") {
    const g = gameRef.current;
    const elapsed = (performance.now() - g.wpmStartTime) / 60000;
    const finalWpm = elapsed > 0 ? Math.round((g.wpmWordsTyped / 5) / elapsed) : 0;
    const finalAcc = g.totalTyped > 0 ? Math.round((g.correctTyped / g.totalTyped) * 100) : 100;
    const isVictory = g.wave > MAX_WAVES[g.mode] && g.enemies.length === 0;

    return (
      <div className="w-full h-full flex items-center justify-center bg-[#080c14]">
        <div className="text-center space-y-6 max-w-md">
          {isVictory ? <Crown className="w-14 h-14 text-amber-400 mx-auto" /> : <Trophy className="w-14 h-14 text-red-400 mx-auto" />}
          <h2 className="text-3xl font-black text-white">{isVictory ? "Victory!" : "Mission Failed"}</h2>
          {isVictory && <p className="text-sm text-amber-400/70">All {MAX_WAVES[g.mode]} waves cleared.</p>}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              <p className="text-2xl font-black text-cyan-400">{finalWpm}</p>
              <p className="text-[10px] text-white/30 uppercase">WPM</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              <p className="text-2xl font-black text-emerald-400">{finalAcc}%</p>
              <p className="text-[10px] text-white/30 uppercase">Accuracy</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              <p className="text-2xl font-black text-amber-400">{g.score.toLocaleString()}</p>
              <p className="text-[10px] text-white/30 uppercase">Score</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="p-3 rounded-lg bg-white/[0.03]"><p className="text-[10px] text-white/30">Destroyed</p><p className="text-sm font-bold text-white">{g.destroyed}</p></div>
            <div className="p-3 rounded-lg bg-white/[0.03]"><p className="text-[10px] text-white/30">Max Combo</p><p className="text-sm font-bold text-amber-400">{g.maxCombo}x</p></div>
            <div className="p-3 rounded-lg bg-white/[0.03]"><p className="text-[10px] text-white/30">Wave</p><p className="text-sm font-bold text-white">{isVictory ? `${g.wave - 1} / ${MAX_WAVES[g.mode]}` : g.wave}</p></div>
            <div className="p-3 rounded-lg bg-white/[0.03]"><p className="text-[10px] text-white/30">Rank</p><p className="text-sm font-bold" style={{ color: rank.color }}>{rank.title}</p></div>
          </div>
          {saveStatus && (
            <p className={`text-xs ${saveStatus === "saved" ? "text-emerald-400" : saveStatus === "not-beaten" ? "text-amber-400" : saveStatus === "error" ? "text-red-400" : "text-white/30"}`}>
              {saveStatus === "saved" ? "Score saved!" : saveStatus === "not-beaten" ? "Nice try!" : saveStatus === "error" ? "Failed to save score" : "Saving score..."}
            </p>
          )}
          <div className="flex gap-3 justify-center">
            <Link href={`/dashboard/games/arena?lang=${language}&mode=${mode}`} className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-sm font-bold hover:bg-cyan-500/30 transition-all">
              <RotateCcw className="w-4 h-4" /> Retry
            </Link>
            <Link href="/dashboard/games/menu" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm font-bold hover:bg-white/[0.08] transition-all">
              <Home className="w-4 h-4" /> Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Playing Screen (Reference Layout) ─────────────────
  return (
    <div className="w-full h-full flex flex-col bg-[#080c14] overflow-hidden" onClick={togglePause}>
      {/* ═══ TOP BAR ═══ */}
      <div className="shrink-0 h-16 border-b border-white/[0.06] bg-white/[0.015] flex items-center justify-between px-5">
        <div className="flex items-center gap-5">
          <Link href="/dashboard/games/menu" onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] text-white/40 hover:bg-white/[0.06] hover:text-white/60 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="text-[10px] text-white/25 uppercase tracking-widest">Encounter</p>
            <p className="text-base font-bold text-white/70">{hudWave >= MAX_WAVES[mode] ? "FINAL WAVE" : `WAVE ${String(hudWave).padStart(2, "0")}`}</p>
          </div>
        </div>

        <div className="flex-1 mx-8 max-w-md">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-bold text-white/60">SCORE: {hudScore.toLocaleString()}</span>
            <span className="text-xs text-white/30">XP: {hudXp} / {hudXpMax}</span>
          </div>
          <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-purple-500/60 to-cyan-500/60" style={{ width: `${(hudXp / hudXpMax) * 100}%` }} />
          </div>
        </div>

        <div className="text-right">
          <p className="text-[10px] text-white/25 uppercase tracking-widest">Input Velocity</p>
          <p className="text-2xl font-black text-cyan-400">{hudWpm} <span className="text-sm font-normal text-white/30">WPM</span></p>
        </div>
      </div>

      {/* ═══ MAIN AREA ═══ */}
      <div className="flex-1 flex min-h-0">
        {/* ─── Left Panel ──────────────────────────── */}
        <div className="w-64 shrink-0 border-r border-white/[0.06] flex flex-col" onClick={(e) => e.stopPropagation()}>
          {/* Training Sectors — Languages */}
          <div className="p-5 border-b border-white/[0.04]">
            <p className="text-[10px] text-white/20 uppercase tracking-widest mb-3">Training Sectors</p>
            <div className="grid grid-cols-2 gap-1.5">
              {LANGUAGES.map((l) => (
                <button key={l.id}
                  onClick={() => { initGame(mode, l.id); }}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    language === l.id
                      ? "bg-cyan-500/10 border border-cyan-500/25 text-cyan-400"
                      : "bg-white/[0.03] border border-transparent text-white/30 hover:text-white/50 hover:bg-white/[0.06]"
                  }`}>
                  <span className="font-mono text-[11px]">{l.icon}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Toggle */}
          <div className="p-5 border-b border-white/[0.04]">
            <p className="text-[10px] text-white/20 uppercase tracking-widest mb-3">Difficulty</p>
            <div className="flex gap-1">
              {MODES.map((m) => (
                <button key={m.id}
                  onClick={() => { initGame(m.id, language); }}
                  className={`flex-1 px-2 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                    mode === m.id
                      ? "bg-white/[0.08] text-white border border-white/[0.1]"
                      : "text-white/30 hover:text-white/50 hover:bg-white/[0.03] border border-transparent"
                  }`}>
                  {m.label.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Center: Canvas ──────────────────────── */}
        <div className="flex-1 relative cursor-pointer" ref={containerRef}
          onClick={(e) => { e.stopPropagation(); togglePause(); }}
          style={screenShake ? { animation: "shake 0.15s" } : undefined}>
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ imageRendering: "auto" }} />
          <input
            ref={inputRef} type="text" value={typedText}
            onKeyDown={handleKeyDown} onChange={() => {}}
            className="absolute opacity-0 pointer-events-none" autoFocus
            autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          />
          {/* Pause Overlay */}
          {paused && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10">
              <div className="text-center space-y-6">
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-cyan-400/50 flex items-center justify-center">
                  <div className="w-5 h-5 border-l-2 border-r-2 border-cyan-400" />
                </div>
                <h2 className="text-2xl font-black text-white tracking-widest uppercase">Paused</h2>
                <button onClick={(e) => { e.stopPropagation(); togglePause(); }}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-700 text-white text-sm font-black uppercase tracking-[0.15em] hover:from-cyan-400 hover:to-cyan-600 transition-all shadow-lg shadow-cyan-500/25">
                  Resume Battle
                </button>
                <button onClick={(e) => { e.stopPropagation(); endGame(); }}
                  className="px-8 py-3.5 rounded-xl border border-red-500/30 text-red-400 text-sm font-bold uppercase tracking-wider hover:bg-red-500/10 transition-all">
                  End Game
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ─── Right Panel ─────────────────────────── */}
        <div className="w-64 shrink-0 border-l border-white/[0.06] flex flex-col" onClick={(e) => e.stopPropagation()}>
          {/* Precision Rating */}
          <div className="p-5 border-b border-white/[0.04]">
            <p className="text-[10px] text-white/20 uppercase tracking-widest mb-3">Precision Rating</p>
            <div className="text-center mb-4">
              <p className="text-5xl font-black text-white">{hudAccuracy}<span className="text-lg text-white/30">%</span></p>
              <Target className="w-5 h-5 text-white/20 mx-auto mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <p className="text-[10px] text-white/20 uppercase">Streak</p>
                <p className="text-xl font-black text-cyan-400">x{hudCombo}</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-white/20 uppercase">Mistakes</p>
                <p className="text-xl font-black text-red-400">{hudMistakes}</p>
              </div>
            </div>
          </div>

          {/* Global Standings */}
          <div className="p-5 flex-1">
            <p className="text-[10px] text-white/20 uppercase tracking-widest mb-3">Global Standings</p>
            <div className="space-y-2.5">
              {standings.length === 0 ? (
                <p className="text-xs text-white/20 text-center py-4">No scores yet</p>
              ) : standings.map((entry, i) => {
                const isYou = entry.emailadd === user?.email;
                const rankColors = ["#fbbf24", "#94a3b8", "#cd7f32"];
                const color = rankColors[i] || "#ffffff";
                return (
                  <div key={entry.id}
                    className={`flex items-center gap-3 px-3 py-3 rounded-lg border transition-all ${
                      isYou ? "bg-cyan-500/[0.06] border-cyan-500/20" : "bg-white/[0.02] border-white/[0.04]"
                    }`}>
                    <span className="text-sm font-bold" style={{ color }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center">
                      <User className="w-4 h-4 text-white/30" />
                    </div>
                    <span className={`flex-1 text-sm font-medium truncate ${isYou ? "text-cyan-400" : "text-white/50"}`}>
                      {isYou ? "YOU" : entry.emailadd.split("@")[0]}
                    </span>
                    <span className={`text-xs font-mono ${isYou ? "text-cyan-400" : "text-white/30"}`}>
                      {entry.points}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upgrade Button */}
          <div className="p-5">
            <button className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-purple-500/20 text-sm font-bold text-white/60 uppercase tracking-wider hover:from-purple-500/30 hover:to-cyan-500/30 transition-all">
              Upgrade Neural Link
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(-3px, 1px); }
          50% { transform: translate(2px, -2px); }
          75% { transform: translate(-1px, 2px); }
        }
      `}</style>
    </div>
  );
}
