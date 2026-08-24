import { getDb } from "@/lib/mongodb";

export type Difficulty = "basic" | "mild" | "hard";

export const START_HP = 8000;

export const DIFF_CONFIG: Record<Difficulty, { color: string; damage: number; label: string }> = {
  basic: { color: "#34d399", damage: 400, label: "BASIC" },
  mild: { color: "#fbbf24", damage: 700, label: "MILD" },
  hard: { color: "#f87171", damage: 1200, label: "HARD" },
};

export interface PlayerInfo {
  user_id: string;
  user_email: string;
  user_name: string;
}

export interface DuelCard {
  cardId: string;
  pairId: number;
  content: string;
  difficulty: Difficulty;
  matched: boolean;
  wrong: boolean;
}

export interface RoundState {
  questionerId: string;
  answererId: string;
  questions: DuelCard[];
  answers: DuelCard[];
}

export type DuelPhase = "question" | "answer" | "finished";

export interface DuelMatchDoc {
  matchId: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
  playerA: PlayerInfo;
  playerB: PlayerInfo;
  hp: Record<string, number>;
  round: 1 | 2;
  phase: DuelPhase;
  round1: RoundState;
  round2: RoundState;
  currentQuestionId: string | null;
  currentWrongCardId: string | null;
  winner: string | null | "draw";
  lastMoveBy: string | null;
  endedBy: "natural" | "surrender" | null;
  finishedAt?: Date;
}

export interface QAPair {
  question: string;
  answer: string;
  difficulty: Difficulty;
}

export function makeId(len = 16): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRound(
  questionerId: string,
  answererId: string,
  pairs: QAPair[]
): RoundState {
  const questions = shuffle(pairs).map((p, i) => ({
    cardId: `q${i}`,
    pairId: i,
    content: p.question,
    difficulty: p.difficulty,
    matched: false,
    wrong: false,
  }));
  const answers = shuffle(pairs).map((p, i) => ({
    cardId: `a${i}`,
    pairId: i,
    content: p.answer,
    difficulty: p.difficulty,
    matched: false,
    wrong: false,
  }));
  return { questionerId, answererId, questions, answers };
}

// ─── Fallback questions (used if AI generation fails) ─────

const FALLBACKS: Record<string, QAPair[]> = {
  python: [
    { question: "What keyword defines a function?", answer: "def", difficulty: "basic" },
    { question: "Which type is immutable — list or tuple?", answer: "Tuple", difficulty: "basic" },
    { question: "What does list.append() do?", answer: "Adds an item to the end", difficulty: "mild" },
    { question: "What is the walrus operator := for?", answer: "Assigns a value inside an expression", difficulty: "mild" },
    { question: "Difference between __str__ and __repr__?", answer: "readable vs unambiguous", difficulty: "hard" },
    { question: "How do you write a single-line comment?", answer: "With #", difficulty: "basic" },
    { question: "What does len() return?", answer: "The number of items", difficulty: "basic" },
    { question: "What does zip() do?", answer: "Pairs items from multiple iterables", difficulty: "mild" },
    { question: "What is a decorator?", answer: "A function that wraps another", difficulty: "mild" },
    { question: "Explain the GIL briefly.", answer: "Only one thread runs bytecode at a time", difficulty: "hard" },
  ],
  javascript: [
    { question: "What keyword declares a block-scoped variable?", answer: "let", difficulty: "basic" },
    { question: "Which keyword declares a constant?", answer: "const", difficulty: "basic" },
    { question: "What does Array.map() return?", answer: "A new transformed array", difficulty: "mild" },
    { question: "What is a Promise?", answer: "An object representing an async result", difficulty: "mild" },
    { question: "Explain event delegation.", answer: "One parent listener handles child events", difficulty: "hard" },
    { question: "What does typeof null return?", answer: "object", difficulty: "basic" },
    { question: "How do you parse a JSON string?", answer: "JSON.parse()", difficulty: "basic" },
    { question: "What is hoisting?", answer: "Declarations move to the top of scope", difficulty: "mild" },
    { question: "What does async/await replace?", answer: "Promise chains", difficulty: "mild" },
    { question: "Explain the event loop.", answer: "Microtasks run before the next macrotask", difficulty: "hard" },
  ],
  java: [
    { question: "What keyword defines a class?", answer: "class", difficulty: "basic" },
    { question: "What is the entry point method?", answer: "public static void main", difficulty: "basic" },
    { question: "== vs .equals()?", answer: "references vs content", difficulty: "mild" },
    { question: "What does the final keyword do?", answer: "Prevents modification or inheritance", difficulty: "mild" },
    { question: "Abstract class vs interface?", answer: "State + behavior vs pure contract", difficulty: "hard" },
    { question: "Which collection stores key-value pairs?", answer: "HashMap", difficulty: "basic" },
    { question: "What does ArrayList store?", answer: "An ordered dynamic list", difficulty: "basic" },
    { question: "What is a constructor?", answer: "Runs when an object is created", difficulty: "mild" },
    { question: "What is polymorphism?", answer: "Same method, different behavior", difficulty: "mild" },
    { question: "Explain garbage collection.", answer: "JVM frees unused objects automatically", difficulty: "hard" },
  ],
  csharp: [
    { question: "What keyword declares a class?", answer: "class", difficulty: "basic" },
    { question: "What is the entry point method?", answer: "Main", difficulty: "basic" },
    { question: "What does the ?. operator do?", answer: "Safe null access", difficulty: "mild" },
    { question: "What is LINQ?", answer: "Language-Integrated Query", difficulty: "mild" },
    { question: "Class vs struct?", answer: "reference type vs value type", difficulty: "hard" },
    { question: "Which keyword starts exception handling?", answer: "try", difficulty: "basic" },
    { question: "What does var mean?", answer: "Type inferred at compile time", difficulty: "basic" },
    { question: "What is a delegate?", answer: "A type-safe function pointer", difficulty: "mild" },
    { question: "What does async/await do?", answer: "Async code that reads like sync", difficulty: "mild" },
    { question: "Explain boxing and unboxing.", answer: "Value type to object and back", difficulty: "hard" },
  ],
  cpp: [
    { question: "What does #include do?", answer: "Includes a header file", difficulty: "basic" },
    { question: "What keyword declares a constant?", answer: "const", difficulty: "basic" },
    { question: "What is a pointer?", answer: "A variable holding a memory address", difficulty: "mild" },
    { question: "What does & in a parameter mean?", answer: "A reference parameter", difficulty: "mild" },
    { question: "Stack vs heap?", answer: "automatic vs manual memory", difficulty: "hard" },
    { question: "What operator allocates dynamic memory?", answer: "new", difficulty: "basic" },
    { question: "What is main()'s return type?", answer: "int", difficulty: "basic" },
    { question: "What is a destructor?", answer: "Runs when an object is destroyed", difficulty: "mild" },
    { question: "What does std::vector store?", answer: "A dynamic array", difficulty: "mild" },
    { question: "What are smart pointers for?", answer: "Automatic memory management", difficulty: "hard" },
  ],
  typescript: [
    { question: "What keyword defines a type alias?", answer: "type", difficulty: "basic" },
    { question: "How do you define an interface?", answer: "interface", difficulty: "basic" },
    { question: "What does ?: mean on a property?", answer: "It is optional", difficulty: "mild" },
    { question: "What is a union type?", answer: "A value that can be one of several types", difficulty: "mild" },
    { question: "Explain generics briefly.", answer: "Types parameterized at use site", difficulty: "hard" },
    { question: "string vs String?", answer: "primitive vs wrapper object", difficulty: "basic" },
    { question: "What does unknown mean?", answer: "Any type that must be narrowed", difficulty: "basic" },
    { question: "What is type narrowing?", answer: "Reducing a union to one type", difficulty: "mild" },
    { question: "What does as const do?", answer: "Makes a value deeply readonly", difficulty: "mild" },
    { question: "interface vs type?", answer: "types can be unions, interfaces merge", difficulty: "hard" },
  ],
  php: [
    { question: "What symbol starts a variable name?", answer: "$", difficulty: "basic" },
    { question: "How do you output text?", answer: "echo", difficulty: "basic" },
    { question: "What does count() do?", answer: "Counts items in an array", difficulty: "mild" },
    { question: "What is an associative array?", answer: "An array with string keys", difficulty: "mild" },
    { question: "== vs === in PHP?", answer: "loose vs strict comparison", difficulty: "hard" },
    { question: "What does isset() check?", answer: "If a variable is set and not null", difficulty: "basic" },
    { question: "How do you concatenate strings?", answer: "With the dot operator", difficulty: "basic" },
    { question: "What is a foreach loop?", answer: "Iterates over arrays", difficulty: "mild" },
    { question: "What is PDO?", answer: "PHP Data Objects for databases", difficulty: "mild" },
    { question: "Explain autoloading.", answer: "Classes load automatically when used", difficulty: "hard" },
  ],
  sql: [
    { question: "Which keyword selects data?", answer: "SELECT", difficulty: "basic" },
    { question: "Which clause filters rows?", answer: "WHERE", difficulty: "basic" },
    { question: "What does JOIN do?", answer: "Combines rows from two tables", difficulty: "mild" },
    { question: "What is a primary key?", answer: "A unique identifier for a row", difficulty: "mild" },
    { question: "INNER vs LEFT JOIN?", answer: "matches only vs keeps all left rows", difficulty: "hard" },
    { question: "Which keyword removes rows?", answer: "DELETE", difficulty: "basic" },
    { question: "Which keyword adds a row?", answer: "INSERT INTO", difficulty: "basic" },
    { question: "What is GROUP BY for?", answer: "Aggregating rows into groups", difficulty: "mild" },
    { question: "What does COUNT(*) return?", answer: "The number of rows", difficulty: "mild" },
    { question: "Explain normalization.", answer: "Organizing data to reduce redundancy", difficulty: "hard" },
  ],
  react: [
    { question: "What hook manages state?", answer: "useState", difficulty: "basic" },
    { question: "What hook runs side effects?", answer: "useEffect", difficulty: "basic" },
    { question: "What is a component?", answer: "A reusable UI function", difficulty: "mild" },
    { question: "What are props?", answer: "Data passed into a component", difficulty: "mild" },
    { question: "Explain the virtual DOM.", answer: "A diffed in-memory copy of the UI", difficulty: "hard" },
    { question: "What is JSX?", answer: "JavaScript that looks like HTML", difficulty: "basic" },
    { question: "What keyword exports a component?", answer: "export default", difficulty: "basic" },
    { question: "What is the key prop for?", answer: "Identifying items in a list", difficulty: "mild" },
    { question: "What does useMemo do?", answer: "Caches a computed value", difficulty: "mild" },
    { question: "Controlled vs uncontrolled inputs?", answer: "state-driven vs DOM-driven", difficulty: "hard" },
  ],
  kotlin: [
    { question: "What keyword defines a function?", answer: "fun", difficulty: "basic" },
    { question: "How do you declare an immutable variable?", answer: "val", difficulty: "basic" },
    { question: "What does ?. do?", answer: "Safe null call", difficulty: "mild" },
    { question: "What is a data class?", answer: "Auto-generates equals and hashCode", difficulty: "mild" },
    { question: "Explain coroutines briefly.", answer: "Lightweight threads for async code", difficulty: "hard" },
    { question: "What keyword declares a mutable variable?", answer: "var", difficulty: "basic" },
    { question: "How do you extend a class?", answer: "With a colon", difficulty: "basic" },
    { question: "What is a lambda?", answer: "An anonymous function", difficulty: "mild" },
    { question: "What does when replace?", answer: "A switch statement", difficulty: "mild" },
    { question: "val vs const val?", answer: "runtime val vs compile-time const", difficulty: "hard" },
  ],
};

function fallbackPairs(language: string): QAPair[] {
  return [...(FALLBACKS[language] ?? FALLBACKS.python)];
}

// ─── AI question generation ───────────────────────────────

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

async function generatePairs(language: string): Promise<QAPair[]> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return fallbackPairs(language);

  const prompt = `You are creating a card-matching duel for IT students in the "${language}" topic.
Generate exactly 10 short question/answer pairs.
- Pairs 1-5 are ROUND 1, pairs 6-10 are ROUND 2.
- In each round of 5: 2 basic, 2 mild, 1 hard.
- Questions must be short, answerable, and topic-specific. Answers must be short phrases (a few words).

Difficulty scope (stay strictly within these topics per difficulty):
- basic (EASY): variables, data types, basic operators
- mild (MEDIUM): loops, functions, arrays, conditions, OOP, basic complexity
- hard (HARD): recursion, scope, trickier logic, code output, edge cases

- Return ONLY a JSON array. No other text, no markdown.

Output format (exactly):
[
  { "difficulty": "basic", "question": "...", "answer": "..." },
  ...
]`;

  try {
    const completion = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You generate study duel questions. Always return responses in the exact JSON format requested." },
          { role: "user", content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 4096,
      }),
    });

    if (!completion.ok) {
      console.error("Duel question generation failed:", completion.status);
      return fallbackPairs(language);
    }

    const data = await completion.json();
    const response = data.choices?.[0]?.message?.content || "";
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return fallbackPairs(language);

    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed) || parsed.length < 10) return fallbackPairs(language);

    const cleaned: QAPair[] = parsed.slice(0, 10).map((raw) => ({
      difficulty:
        raw.difficulty === "basic" || raw.difficulty === "mild" || raw.difficulty === "hard"
          ? raw.difficulty
          : "basic",
      question: typeof raw.question === "string" ? raw.question : "",
      answer: typeof raw.answer === "string" ? raw.answer : "",
    })).filter((p) => p.question && p.answer);

    if (cleaned.length < 10) return fallbackPairs(language);
    return cleaned;
  } catch (err) {
    console.error("Duel question generation failed:", err);
    return fallbackPairs(language);
  }
}

// ─── Match creation ────────────────────────────────────────

export async function createDuelMatch(
  playerA: PlayerInfo,
  playerB: PlayerInfo,
  language: string
): Promise<DuelMatchDoc> {
  const pairs = await generatePairs(language);
  const round1Pairs = pairs.slice(0, 5);
  const round2Pairs = pairs.slice(5, 10);

  const matchId = makeId();
  const now = new Date();

  const match: DuelMatchDoc = {
    matchId,
    language,
    createdAt: now,
    updatedAt: now,
    playerA,
    playerB,
    hp: {
      [playerA.user_id]: START_HP,
      [playerB.user_id]: START_HP,
    },
    round: 1,
    phase: "question",
    round1: buildRound(playerA.user_id, playerB.user_id, round1Pairs),
    round2: buildRound(playerB.user_id, playerA.user_id, round2Pairs),
    currentQuestionId: null,
    currentWrongCardId: null,
    winner: null,
    lastMoveBy: null,
    endedBy: null,
  };

  const db = await getDb();
  await db.collection<DuelMatchDoc>("duel_matches").insertOne(match);
  return match;
}

export function getOpponentOf(match: DuelMatchDoc, userId: string): PlayerInfo | null {
  if (match.playerA.user_id === userId) return match.playerB;
  if (match.playerB.user_id === userId) return match.playerA;
  return null;
}