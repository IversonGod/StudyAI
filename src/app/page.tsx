"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  Bot,
  FileText,
  BookOpen,
  Layers,
  Calendar,
  Sparkles,
  Gamepad2,
  Bug,
  Terminal,
  ChevronRight,
  Star,
  Users,
  Clock,
  Zap,
  ArrowRight,
  Menu,
  X,
  Send,
  CheckCircle2,
  Trophy,
  Flame,
  Code2,
  BrainCircuit,
  MessageSquare,
  BarChart3,
  ShieldCheck,
  Play,
  RotateCcw,
  Sparkles as SparklesIcon,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CritiQuestLogo } from "@/components/ui/CritiQuestLogo";

const aiPrompts = [
  {
    topic: "Data Structures",
    icon: Code2,
    prompt: "Explain Binary Search Trees vs AVL Trees simply",
    response: `### 🌲 Binary Search Tree (BST) vs AVL Tree

- **BST**: Node left < Root < Node right. Search is average **O(log n)**, but worst-case **O(n)** if unbalanced (skewed).
- **AVL Tree**: Self-balancing BST! Height difference (balance factor) between left & right subtrees is at most **1**.
- **Key Takeaway**: AVL guarantees strict **O(log n)** lookup time via rotations!

\`\`\`python
# AVL Balance Condition Check
def get_balance(node):
    if not node: return 0
    return height(node.left) - height(node.right)
\`\`\``,
  },
  {
    topic: "Web Development",
    icon: Zap,
    prompt: "How does React 19 Server Components work?",
    response: `### ⚡ React 19 Server Components (RSC)

1. **Zero Bundle Impact**: RSC run purely on the server. Dependencies (like heavy markdown or date parsers) stay on the server.
2. **Direct DB Access**: Fetch data right inside async components without extra API fetch boilerplate.
3. **Streaming SSR**: Stream HTML chunks via \`<Suspense>\` for instant initial render.

\`\`\`tsx
// Async Server Component
export default async function NotePage({ params }) {
  const note = await db.notes.findUnique({ id: params.id });
  return <article>{note.content}</article>;
}
\`\`\``,
  },
  {
    topic: "SQL & Databases",
    icon: Terminal,
    prompt: "Explain INNER JOIN vs LEFT JOIN with an example",
    response: `### 🗄️ SQL JOIN Quick Breakdown

- **INNER JOIN**: Returns only matching rows in BOTH tables.
- **LEFT JOIN**: Returns ALL rows from left table + matched rows from right table (NULL if no match).

\`\`\`sql
-- Get all students and their enrolled courses (if any)
SELECT s.name, c.title 
FROM students s 
LEFT JOIN enrollments e ON s.id = e.student_id;
\`\`\``,
  },
  {
    topic: "Cyber Security",
    icon: ShieldCheck,
    prompt: "What is SQL Injection and how to prevent it?",
    response: `### 🛡️ Preventing SQL Injection (SQLi)

- **The Threat**: Untrusted user inputs concatenated directly into SQL queries execute malicious database code.
- **The Fix**: Always use **Parameterized Queries / Prepared Statements** or Object-Relational Mappers (ORMs).

\`\`\`javascript
// ❌ VULNERABLE
const query = \`SELECT * FROM users WHERE email = '\${userEmail}'\`;

// ✅ SECURE (Parameterized)
const query = 'SELECT * FROM users WHERE email = ?';
await db.query(query, [userEmail]);
\`\`\``,
  },
];

const liveTickerItems = [
  { name: "Alex M.", university: "Wesleyan Univ", action: "won a SQL Duel", xp: "+150 XP", color: "from-amber-500 to-orange-500" },
  { name: "Sophia K.", university: "IT Dept", action: "mastered 25 Flashcards", xp: "+80 XP", color: "from-blue-500 to-cyan-500" },
  { name: "Carlos R.", university: "BSIT-3A", action: "generated AI Study Plan", xp: "+50 XP", color: "from-purple-500 to-pink-500" },
  { name: "Maria S.", university: "BSIT-4B", action: "completed Debug Challenge", xp: "+120 XP", color: "from-emerald-500 to-teal-500" },
];

const aiFeatures = [
  {
    icon: FileText,
    title: "AI Notes Organizer",
    desc: "Transform chaotic lecture notes into structured, searchable markdown summaries with automated tagging.",
    badge: "Instant Summaries",
    gradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
    border: "border-blue-500/30",
  },
  {
    icon: BookOpen,
    title: "AI Lesson Summarizer",
    desc: "Distill 50-page textbook chapters & PDF slides into high-yield 5-minute revision outlines.",
    badge: "90% Time Saved",
    gradient: "from-purple-500/20 via-pink-500/10 to-transparent",
    border: "border-purple-500/30",
  },
  {
    icon: Layers,
    title: "AI Flashcard Engine",
    desc: "Auto-generate spaced-repetition flashcards directly from your notes or topic prompts.",
    badge: "Spaced Repetition",
    gradient: "from-cyan-500/20 via-blue-500/10 to-transparent",
    border: "border-cyan-500/30",
  },
  {
    icon: Calendar,
    title: "Smart Study Planner",
    desc: "AI adjusts your study calendar dynamically based on exam schedules, mastery levels & availability.",
    badge: "Adaptive Schedule",
    gradient: "from-emerald-500/20 via-teal-500/10 to-transparent",
    border: "border-emerald-500/30",
  },
  {
    icon: Bot,
    title: "24/7 AI Tutor Chat",
    desc: "Ask complex coding questions, solve algorithm bugs, and get step-by-step math or logic explanations.",
    badge: "Gemini & Groq Inside",
    gradient: "from-rose-500/20 via-orange-500/10 to-transparent",
    border: "border-rose-500/30",
  },
  {
    icon: Trophy,
    title: "Peer Review & Duels",
    desc: "Challenge classmates to timed 1v1 quiz battles, climb leaderboard ranks, and earn achievement badges.",
    badge: "Gamified XP",
    gradient: "from-amber-500/20 via-yellow-500/10 to-transparent",
    border: "border-amber-500/30",
  },
];

const gameFeatures = [
  {
    title: "Byte Rush",
    desc: "Master key syntax and boost WPM with real Python, JavaScript, and Java typing combat.",
    tag: "Speed Challenge",
    image: "/images/byte-rush.png",
  },
  {
    title: "Bug Buster",
    desc: "Spot syntax errors, logic flaws, and memory leaks before time runs out.",
    tag: "Logic & Debugging",
    image: "/images/bug-buster.png",
  },
  {
    title: "Card Rivals",
    desc: "Compete head-to-head with classmates in real-time 1v1 quiz battle arenas.",
    tag: "Multiplayer",
    image: "/images/card-rivals.png",
  },
  {
    title: "SQL Master",
    desc: "Write joins, aggregations, and subqueries against live simulated databases.",
    tag: "Database Arena",
    icon: Terminal,
  },
];

const testimonials = [
  {
    name: "Maria Santos",
    role: "3rd Year IT Student • Wesleyan Univ",
    quote: "CritiQuest transformed how I prepare for major exams. The AI flashcard engine alone saved me 15+ hours every midterm season!",
    avatar: "MS",
    rating: 5,
  },
  {
    name: "James Cruz",
    role: "2nd Year IT Student • Wesleyan Univ",
    quote: "The SQL and debugging challenge duels make learning feel like an e-sports competition. My WPM and code speed jumped dramatically!",
    avatar: "JC",
    rating: 5,
  },
  {
    name: "Sarah Lim",
    role: "4th Year IT Student • Wesleyan Univ",
    quote: "The Smart Planner synchronized all my capstone deliverables with review topics. I never miss a study deadline anymore.",
    avatar: "SL",
    rating: 5,
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPromptIndex, setSelectedPromptIndex] = useState(0);
  const [customInput, setCustomInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [displayedText, setDisplayedText] = useState(aiPrompts[0].response);
  const [tickerIndex, setTickerIndex] = useState(0);

  // Auto-rotate ticker every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % liveTickerItems.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const handleSelectPrompt = (index: number) => {
    setSelectedPromptIndex(index);
    setIsTyping(true);
    setDisplayedText("");
    
    let currentText = aiPrompts[index].response;
    let charIndex = 0;
    
    const interval = setInterval(() => {
      if (charIndex < currentText.length) {
        setDisplayedText((prev) => currentText.slice(0, charIndex + 4));
        charIndex += 4;
      } else {
        setDisplayedText(currentText);
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 12);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    
    setIsTyping(true);
    setDisplayedText("");
    const generated = `### 🤖 AI Tutor Response for: "${customInput}"\n\n- **Analysis**: Here is an instant breakdown customized for your study goal.\n- **Key Concept**: Always break complex problems into smaller sub-tasks.\n- **Pro-Tip**: Use flashcards to test active recall on this topic!`;
    
    let charIndex = 0;
    const interval = setInterval(() => {
      if (charIndex < generated.length) {
        setDisplayedText((prev) => generated.slice(0, charIndex + 4));
        charIndex += 4;
      } else {
        setDisplayedText(generated);
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 12);
    setCustomInput("");
  };

  return (
    <div className="min-h-screen bg-[#070913] text-[#E2E8F0] selection:bg-purple-500 selection:text-white overflow-x-hidden">
      {/* Dynamic Animated Mesh & Radial Light Flares */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-purple-600/20 via-cyan-500/15 to-rose-500/20 blur-[140px] rounded-full animate-pulse-glow" />
        <div className="absolute top-[35%] -left-32 w-[600px] h-[600px] bg-gradient-to-br from-blue-600/15 to-indigo-600/20 blur-[160px] rounded-full" />
        <div className="absolute bottom-10 right-[-100px] w-[700px] h-[700px] bg-gradient-to-tl from-purple-600/15 via-rose-500/15 to-transparent blur-[160px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
      </div>

      {/* Floating Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#070913]/75 backdrop-blur-2xl transition-all duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <CritiQuestLogo size="sm" showText={false} />
              <div>
                <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent uppercase">
                  CRITIQUEST
                </span>
                <span className="block text-[10px] font-semibold text-purple-400 tracking-wider uppercase -mt-1">
                  Wesleyan Hub
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
              <a href="#ai-tutor" className="hover:text-white transition-colors flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                AI Tutor Preview
              </a>
              <a href="#features" className="hover:text-white transition-colors">
                Features
              </a>
              <a href="#games" className="hover:text-white transition-colors">
                IT Arena
              </a>
              <a href="#testimonials" className="hover:text-white transition-colors">
                Testimonials
              </a>
            </div>

            {/* Status Pill & Action Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                AI Engines Active
              </div>
              <ThemeToggle />
              <Link
                href="/login"
                className="text-sm font-medium text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="relative group overflow-hidden rounded-xl p-[1px] font-medium text-sm transition-transform active:scale-95 shadow-lg shadow-purple-500/20"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 animate-gradient" />
                <span className="relative block px-5 py-2.5 bg-[#0B0D1B] rounded-[11px] text-white group-hover:bg-transparent transition-colors font-semibold flex items-center gap-2">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/10 bg-[#0B0D1B]/95 backdrop-blur-2xl px-6 py-6 space-y-4"
            >
              <a href="#ai-tutor" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-slate-300 hover:text-white">
                AI Tutor Preview
              </a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-slate-300 hover:text-white">
                Features
              </a>
              <a href="#games" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-slate-300 hover:text-white">
                IT Arena
              </a>
              <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-medium text-slate-300 hover:text-white">
                Testimonials
              </a>
              <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-medium text-slate-300 bg-white/5 rounded-xl border border-white/10"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 rounded-xl shadow-lg shadow-purple-500/25"
                >
                  Get Started Free
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-12 pb-20 lg:pt-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Pill & Announcement */}
          <div className="flex flex-col items-center text-center mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 via-indigo-500/15 to-pink-500/10 border border-purple-500/30 backdrop-blur-md mb-6 shadow-xl shadow-purple-500/10"
            >
              <SparklesIcon className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="text-xs sm:text-sm font-medium bg-gradient-to-r from-purple-300 via-indigo-200 to-pink-300 bg-clip-text text-transparent">
                Next-Gen AI Platform for Wesleyan IT Students
              </span>
              <span className="bg-purple-500/20 text-purple-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-400/30">
                v2.0 Active
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl leading-[1.1] mb-8"
            >
              Master Your IT Degree With{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-sm">
                AI Intelligence
              </span>{" "}
              & Gamified Duels
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-300 max-w-3xl leading-relaxed mb-10 font-normal"
            >
              Generate AI notes, convert textbook slides into spaced-repetition flashcards, solve logic bugs, and compete in multiplayer IT challenges.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
            >
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 text-white font-semibold text-base shadow-xl shadow-purple-600/30 hover:shadow-purple-600/50 hover:scale-[1.02] active:scale-95 transition-all duration-200"
              >
                Start Learning Now
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#ai-tutor"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/5 border border-white/15 text-slate-200 hover:bg-white/10 hover:text-white font-semibold text-base backdrop-blur-xl transition-all"
              >
                <Play className="w-4 h-4 text-purple-400 fill-purple-400" />
                Try Live AI Demo
              </a>
            </motion.div>
          </div>

          {/* Live Activity Ticker */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="max-w-2xl mx-auto my-12 p-3 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider pl-2 shrink-0">
              <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
              Live Activity:
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={tickerIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 truncate"
              >
                <span className="font-semibold text-white">{liveTickerItems[tickerIndex].name}</span>
                <span className="text-slate-500 hidden sm:inline">({liveTickerItems[tickerIndex].university})</span>
                <span className="text-slate-400">{liveTickerItems[tickerIndex].action}</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${liveTickerItems[tickerIndex].color}`}>
                  {liveTickerItems[tickerIndex].xp}
                </span>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Interactive AI Tutor Preview Widget (Hero Feature) */}
          <div id="ai-tutor" className="relative mt-8 max-w-5xl mx-auto">
            <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 opacity-30 blur-2xl animate-pulse" />
            <div className="relative rounded-3xl bg-[#0C0F22]/90 border border-white/15 shadow-2xl backdrop-blur-2xl overflow-hidden">
              {/* Window Header */}
              <div className="px-6 py-4 bg-white/[0.04] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-xs font-mono text-slate-400 ml-2 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-purple-400" />
                    Interactive AI Tutor Preview (Live Sandbox)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-purple-300 px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-400/30">
                    Gemini 3.6 & Groq Powered
                  </span>
                </div>
              </div>

              {/* Topic Selector Chips */}
              <div className="px-6 py-3 bg-black/20 border-b border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none">
                <span className="text-xs font-semibold text-slate-400 shrink-0">Sample Topics:</span>
                {aiPrompts.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = selectedPromptIndex === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectPrompt(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 ${
                        isSelected
                          ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                          : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.topic}
                    </button>
                  );
                })}
              </div>

              {/* Chat Content Body */}
              <div className="p-6 md:p-8 space-y-6 min-h-[320px]">
                {/* User Prompt Message */}
                <div className="flex items-start gap-4 justify-end">
                  <div className="max-w-xl bg-purple-600/30 border border-purple-500/40 rounded-2xl rounded-tr-none px-5 py-3 text-sm text-purple-100 shadow-md">
                    <p className="font-semibold text-xs text-purple-300 mb-1">Your Question:</p>
                    {aiPrompts[selectedPromptIndex].prompt}
                  </div>
                  <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    YOU
                  </div>
                </div>

                {/* AI Response Box */}
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-purple-500/30">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="flex-1 bg-white/[0.04] border border-white/10 rounded-2xl rounded-tl-none p-5 text-sm text-slate-200">
                    <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
                      <span className="text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Explanation Engine
                      </span>
                      {isTyping && (
                        <span className="text-xs text-slate-400 animate-pulse flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                          Streaming output...
                        </span>
                      )}
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none space-y-2 font-sans">
                      <div className="whitespace-pre-wrap leading-relaxed font-mono text-xs sm:text-sm text-slate-200">
                        {displayedText}
                      </div>
                    </div>

                    {/* Quick Flashcard Conversion Button */}
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs text-slate-400">Want to memorize this concept?</span>
                      <button className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors">
                        <Layers className="w-3.5 h-3.5" />
                        + Convert to AI Flashcard
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat Input Field Sandbox */}
              <form onSubmit={handleCustomSubmit} className="p-4 bg-black/40 border-t border-white/10 flex gap-3">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Ask the AI Tutor any IT question (e.g. 'Explain recursion with code')..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 transition-colors"
                />
                <button
                  type="submit"
                  disabled={isTyping}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-purple-600/20 active:scale-95 transition-all disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  Ask AI
                </button>
              </form>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-5xl mx-auto">
            {[
              { icon: Users, value: "1,200+", label: "Wesleyan Students", sub: "Active Learners" },
              { icon: FileText, value: "18,400+", label: "AI Notes Organized", sub: "Auto-Summarized" },
              { icon: Layers, value: "42,000+", label: "Flashcards Mastered", sub: "Spaced Repetition" },
              { icon: Trophy, value: "9,500+", label: "Quiz Duels Won", sub: "Gamified Points" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl text-center relative overflow-hidden group hover:border-purple-500/40 transition-all"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/15 transition-all" />
                <stat.icon className="w-6 h-6 text-purple-400 mx-auto mb-3" />
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{stat.value}</p>
                <p className="text-sm font-medium text-slate-300 mt-1">{stat.label}</p>
                <p className="text-[11px] text-purple-400 font-semibold">{stat.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid AI Features Showcase */}
      <section id="features" className="py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-300 mb-4">
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              Comprehensive AI Toolkit
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
              Everything You Need To{" "}
              <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-pink-400 bg-clip-text text-transparent">
                Ace Every Exam
              </span>
            </h2>
            <p className="text-slate-300 text-base sm:text-lg">
              Designed specifically around Computer Science and Information Technology curricula.
            </p>
          </div>

          {/* Grid Layout */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {aiFeatures.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={i}
                  whileHover={{ y: -6 }}
                  className={`p-8 rounded-3xl bg-gradient-to-b ${feat.gradient} border ${feat.border} backdrop-blur-xl relative overflow-hidden group transition-all duration-300 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white group-hover:scale-110 transition-transform shadow-lg">
                        <Icon className="w-6 h-6 text-purple-300" />
                      </div>
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 border border-white/10 text-purple-200">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{feat.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed mb-6">{feat.desc}</p>
                  </div>
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-purple-300 group-hover:text-purple-200 transition-colors">
                    <span>Explore Feature</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gamified IT Skills Arena */}
      <section id="games" className="py-24 relative z-10 bg-gradient-to-b from-transparent via-purple-950/20 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-semibold text-pink-300 mb-4">
              <Gamepad2 className="w-3.5 h-3.5 text-pink-400" />
              Gamified IT Arena
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
              Turn Practice Into{" "}
              <span className="bg-gradient-to-r from-pink-400 via-rose-300 to-amber-300 bg-clip-text text-transparent">
                Victory & Leaderboards
              </span>
            </h2>
            <p className="text-slate-300 text-base sm:text-lg">
              Gain XP, unlock badges, and challenge classmates to live coding & quiz duels.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {gameFeatures.map((game, i) => {
              const Icon = game.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-pink-500/40 backdrop-blur-xl transition-all duration-300 group hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full h-24 mb-6 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {game.image ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={game.image}
                          alt={game.title}
                          className="h-20 w-auto max-w-full object-contain filter drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
                        />
                      ) : (
                        Icon && (
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
                            <Icon className="w-7 h-7" />
                          </div>
                        )
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-pink-400 uppercase tracking-wider block mb-1">
                      {game.tag}
                    </span>
                    <h3 className="text-lg font-bold text-white mb-2">{game.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{game.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
              Loved By Wesleyan Students
            </h2>
            <p className="text-slate-300 text-base">
              Here is what IT & CS majors have to say about their experience with CritiQuest.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-purple-500/30 backdrop-blur-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed italic mb-6">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                    {t.avatar}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.name}</h4>
                    <p className="text-xs text-slate-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl p-10 sm:p-16 bg-gradient-to-r from-purple-900/60 via-indigo-900/60 to-pink-900/60 border border-purple-500/30 overflow-hidden text-center backdrop-blur-2xl shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px]" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-6">
                Ready to Upgrade Your Study Game?
              </h2>
              <p className="text-slate-200 text-base sm:text-lg mb-8 leading-relaxed">
                Join 1,200+ students studying smarter with AI-driven notes, automated flashcards, and interactive battle arenas.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-white text-slate-900 font-bold text-base hover:bg-slate-100 transition-transform active:scale-95 shadow-xl shadow-white/10"
              >
                Create Your Free Account
                <ArrowRight className="w-5 h-5 text-slate-900" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 relative z-10 bg-[#05060D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <CritiQuestLogo size="sm" showText={false} />
              <span className="text-lg font-bold text-white uppercase tracking-wider">CritiQuest • Wesleyan University Philippines</span>
            </div>
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} CritiQuest. Built for IT & Computer Science students. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
