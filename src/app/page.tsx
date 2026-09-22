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
  Code,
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
} from "lucide-react";
import { useState } from "react";

const aiFeatures = [
  { icon: FileText, title: "AI Notes Organizer", desc: "Automatically organize and structure your lecture notes with AI-powered categorization." },
  { icon: BookOpen, title: "AI Lesson Summarizer", desc: "Get concise summaries of lengthy lessons and textbook chapters in seconds." },
  { icon: Layers, title: "AI Flashcard Creator", desc: "Instantly create effective flashcards from any content for efficient memorization." },
  { icon: Calendar, title: "Smart Study Planner", desc: "AI-optimized study schedules based on your exam dates and learning patterns." },
  { icon: Bot, title: "AI Tutor Chat", desc: "Get instant explanations, answers, and guidance from your personal AI tutor." },
];

const gameFeatures = [
  { icon: Gamepad2, title: "Typing Challenge", desc: "Improve your coding speed with timed typing tests using real code snippets." },
  { icon: Bug, title: "Debugging Challenge", desc: "Find and fix bugs in broken code to sharpen your debugging skills." },
  { icon: Terminal, title: "SQL Challenge", desc: "Write SQL queries to solve database problems and earn XP." },
];

const testimonials = [
  { name: "Maria Santos", role: "3rd Year IT Student", quote: "StudyAI transformed how I study. The AI flashcard creator saved me hours of preparation time." },
  { name: "James Cruz", role: "2nd Year IT Student", quote: "The gamified challenges make learning feel like a game. I've improved my coding speed by 40%." },
  { name: "Sarah Lim", role: "4th Year IT Student", quote: "The smart study planner helped me organize my review schedule perfectly before finals." },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0B0C16] text-[#E2E8F0]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-[#475569]/30 bg-[#0B0C16]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#0047BB] flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-[#E2E8F0]">StudyAI</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-[#64748B] hover:text-[#E2E8F0] transition-colors">Features</a>
              <a href="#games" className="text-sm text-[#64748B] hover:text-[#E2E8F0] transition-colors">Games</a>
              <a href="#testimonials" className="text-sm text-[#64748B] hover:text-[#E2E8F0] transition-colors">Testimonials</a>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              <Link href="/login" className="text-sm text-[#64748B] hover:text-[#E2E8F0] transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-sm font-medium bg-[#0047BB] text-white px-5 py-2 rounded-xl hover:bg-[#003A99] transition-all shadow-lg shadow-[#0047BB]/25"
              >
                Get Started Free
              </Link>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-[#1E293B] text-[#64748B]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#475569]/30 bg-[#0B0C16] p-4 space-y-3">
            <a href="#features" className="block text-sm text-[#64748B] hover:text-[#E2E8F0]">Features</a>
            <a href="#games" className="block text-sm text-[#64748B] hover:text-[#E2E8F0]">Games</a>
            <a href="#testimonials" className="block text-sm text-[#64748B] hover:text-[#E2E8F0]">Testimonials</a>
            <hr className="border-[#475569]/30" />
            <Link href="/login" className="block text-sm text-[#64748B] hover:text-[#E2E8F0]">Sign In</Link>
            <Link href="/register" className="block text-sm font-medium bg-[#0047BB] text-white text-center px-5 py-2.5 rounded-xl">
              Get Started Free
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-[#0047BB]/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-20 right-1/4 w-72 h-72 bg-[#64748B]/20 rounded-full blur-[128px]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0047BB]/10 border border-[#0047BB]/20 mb-8">
              <Sparkles className="w-3.5 h-3.5 text-[#0047BB]" />
              <span className="text-xs font-medium text-[#0047BB]">AI-Powered Learning Platform</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6">
              <span className="text-[#E2E8F0]">Your </span>
              <span className="text-gradient">Intelligent</span>
              <br />
              <span className="text-[#E2E8F0]">Learning Companion</span>
            </h1>
            <p className="text-lg sm:text-xl text-[#64748B] max-w-2xl mx-auto mb-10 leading-relaxed">
              Study smarter with AI-powered notes, personalized learning, and gamified IT challenges.
              Built for IT students at Wesleyan University Philippines.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-8 text-base font-medium bg-[#0047BB] text-white rounded-xl hover:bg-[#003A99] transition-all shadow-lg shadow-[#0047BB]/25 active:scale-95"
              >
                Start Learning
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-8 text-base font-medium bg-[#1E293B] text-[#E2E8F0] border border-[#475569] rounded-xl hover:bg-[#334155] transition-all"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto">
            {[
              { icon: Users, value: "1,200+", label: "Active Students" },
              { icon: FileText, value: "15,000+", label: "Notes Created" },
              { icon: Layers, value: "8,500+", label: "Flashcards Created" },
              { icon: Clock, value: "25,000+", label: "Study Hours" },
            ].map((stat, i) => (
              <div key={i} className="text-center p-4 rounded-2xl bg-[#1E293B]/50 border border-[#475569]/30">
                <stat.icon className="w-5 h-5 text-[#0047BB] mx-auto mb-2" />
                <p className="text-xl font-bold text-[#E2E8F0]">{stat.value}</p>
                <p className="text-xs text-[#64748B]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section id="features" className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0047BB]/10 border border-[#0047BB]/20 mb-4">
              <Zap className="w-3 h-3 text-[#0047BB]" />
              <span className="text-xs font-medium text-[#0047BB]">AI Features</span>
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#E2E8F0] mb-4">
              Powered by Artificial Intelligence
            </h2>
            <p className="text-[#64748B] max-w-xl mx-auto">
              Leverage cutting-edge AI to enhance every aspect of your learning journey.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {aiFeatures.map((feature, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl bg-[#1E293B]/50 border border-[#475569]/30 hover:bg-[#1E293B] hover:border-[#0047BB]/30 transition-all duration-300 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0047BB]/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-[#0047BB]" />
                </div>
                <h3 className="text-lg font-semibold text-[#E2E8F0] mb-2">{feature.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section id="games" className="py-20 lg:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0047BB]/5 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#64748B]/10 border border-[#64748B]/20 mb-4">
              <Gamepad2 className="w-3 h-3 text-[#64748B]" />
              <span className="text-xs font-medium text-[#64748B]">Gamified Learning</span>
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#E2E8F0] mb-4">
              IT Skills Arena
            </h2>
            <p className="text-[#64748B] max-w-xl mx-auto">
              Learn through play. Challenge yourself and compete with fellow students.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {gameFeatures.map((game, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl bg-[#1E293B]/50 border border-[#475569]/30 hover:bg-[#1E293B] hover:border-[#64748B]/30 transition-all duration-300 cursor-pointer text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#64748B]/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <game.icon className="w-7 h-7 text-[#64748B]" />
                </div>
                <h3 className="text-base font-semibold text-[#E2E8F0] mb-2">{game.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{game.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-[#E2E8F0] mb-4">
              Loved by Students
            </h2>
            <p className="text-[#64748B] max-w-xl mx-auto">
              See what IT students at Wesleyan University are saying about StudyAI.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[#1E293B]/50 border border-[#475569]/30 hover:bg-[#1E293B] transition-all"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-[#64748B] leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0047BB] flex items-center justify-center text-white text-xs font-bold">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#E2E8F0]">{t.name}</p>
                    <p className="text-xs text-[#64748B]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative p-10 lg:p-16 rounded-3xl bg-[#1E293B]/50 border border-[#475569]/30 text-center overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#0047BB]/10 rounded-full blur-[128px]" />
            <div className="relative">
              <h2 className="text-3xl lg:text-4xl font-bold text-[#E2E8F0] mb-4">
                Ready to Transform Your Study Habits?
              </h2>
              <p className="text-[#64748B] max-w-lg mx-auto mb-8">
                Join 1,200+ IT students already using StudyAI to study smarter, not harder.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 h-12 px-8 text-base font-medium bg-[#0047BB] text-white rounded-xl hover:bg-[#003A99] transition-all shadow-lg shadow-[#0047BB]/25 active:scale-95"
              >
                Get Started for Free
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#475569]/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-[#0047BB] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold text-[#E2E8F0]">StudyAI</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                AI-powered learning platform for IT students at Wesleyan University Philippines.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#E2E8F0] mb-3">Platform</h4>
              <div className="space-y-2">
                <a href="#features" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">AI Features</a>
                <a href="#games" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Games</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Pricing</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">API</a>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#E2E8F0] mb-3">Resources</h4>
              <div className="space-y-2">
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Documentation</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Blog</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Support</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Status</a>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#E2E8F0] mb-3">Legal</h4>
              <div className="space-y-2">
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Privacy</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Terms</a>
                <a href="#" className="block text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">License</a>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-[#475569]/30 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#64748B]">
              &copy; 2026 StudyAI. Wesleyan University Philippines. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">GitHub</a>
              <a href="#" className="text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Twitter</a>
              <a href="#" className="text-xs text-[#64748B] hover:text-[#E2E8F0] transition-colors">Discord</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
