"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { useAuth } from "@/components/AuthProvider";
import { useUserProfile } from "@/lib/useUserProfile";
import {
  Clock,
  Flame,
  Zap,
  TrendingUp,
  Brain,
  ArrowRight,
  Calendar,
  Trophy,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const { profile, loading } = useUserProfile();
  const firstName = user?.user_metadata?.first_name || user?.email?.split("@")[0] || "Student";

  const xpForNextLevel = profile.level * 500;
  const xpProgress = xpForNextLevel > 0 ? (profile.xp_points / xpForNextLevel) * 100 : 0;

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 bg-[#1E293B] rounded-lg" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-[#1E293B]/50 rounded-2xl" />
            ))}
          </div>
          <div className="h-64 bg-[#1E293B]/50 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-[#E2E8F0]">Welcome back, {firstName} 👋</h1>
        <p className="text-sm text-[#64748B] mt-1">Here&apos;s your learning overview for today.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: "Study Hours", value: `${profile.study_hours}h`, color: "text-[#0047BB]" },
          { icon: Flame, label: "Learning Streak", value: `${profile.learning_streak} days`, color: "text-orange-400" },
          { icon: Zap, label: "XP Points", value: profile.xp_points.toLocaleString(), color: "text-amber-400" },
        ].map((stat, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-9 h-9 rounded-xl bg-[#1E293B] flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-[#E2E8F0]">{stat.value}</p>
            <p className="text-xs text-[#64748B] mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Learning Progress */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-[#E2E8F0]">Learning Progress</h2>
            <Badge variant="info">This Semester</Badge>
          </div>
          <div className="space-y-5">
            {[
              { subject: "Programming", progress: profile.programming_progress, color: "#0047BB" },
              { subject: "Database", progress: profile.database_progress, color: "#64748B" },
              { subject: "Networking", progress: profile.networking_progress, color: "#0047BB" },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-[#64748B]">{item.subject}</span>
                  <span className="text-sm font-medium text-[#E2E8F0]">{item.progress}%</span>
                </div>
                <Progress value={item.progress} color={item.color} size="md" />
              </div>
            ))}
          </div>
        </Card>

        {/* Level & Streak */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#0047BB] flex items-center justify-center mx-auto mb-3">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <p className="text-xs text-[#64748B] mb-1">Level</p>
              <p className="text-3xl font-bold text-[#E2E8F0]">{profile.level}</p>
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-[#64748B]">XP Progress</span>
                  <span className="text-[10px] text-[#64748B]">{profile.xp_points}/{xpForNextLevel}</span>
                </div>
                <Progress value={profile.xp_points} max={xpForNextLevel} color="#0047BB" size="sm" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#64748B] flex items-center justify-center mx-auto mb-3">
                <Flame className="w-8 h-8 text-white" />
              </div>
              <p className="text-xs text-[#64748B] mb-1">Study Streak</p>
              <p className="text-3xl font-bold text-[#E2E8F0]">
                {profile.learning_streak > 0 ? `🔥 ${profile.learning_streak}` : "0"}
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                {profile.learning_streak > 0
                  ? `Day${profile.learning_streak !== 1 ? "s" : ""} in a row!`
                  : "Start studying to build your streak!"}
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* AI Recommendation */}
      <Card variant="gradient" className="p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0047BB]/30 flex items-center justify-center shrink-0">
            <Brain className="w-6 h-6 text-[#0047BB]" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-[#E2E8F0] mb-1">AI Recommendation</h3>
            <p className="text-sm text-[#64748B]">
              {profile.database_progress < 50 ? (
                <>
                  Your database score is <span className="text-amber-400 font-medium">{profile.database_progress}%</span>. Recommended:
                  <span className="text-[#0047BB] font-medium"> SQL Challenge</span> +{" "}
                  <span className="text-[#64748B] font-medium">Database Flashcards</span>
                </>
              ) : (
                <>
                  Great progress! Keep up the momentum with{" "}
                  <span className="text-[#0047BB] font-medium">AI Flashcard Creator</span> or{" "}
                  <span className="text-[#64748B] font-medium">Flashcard Review</span>
                </>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard/games"
              className="h-9 px-4 flex items-center gap-1.5 bg-[#0047BB] text-white text-xs font-medium rounded-xl hover:bg-[#003A99] transition-all"
            >
              Play Games <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              href="/dashboard/flashcards"
              className="h-9 px-4 flex items-center gap-1.5 bg-[#1E293B] text-[#E2E8F0] text-xs font-medium rounded-xl hover:bg-[#334155] transition-all border border-[#475569]"
            >
              Flashcards
            </Link>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-[#E2E8F0] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { href: "/dashboard/assistant", icon: Brain, label: "AI Chat", color: "bg-[#0047BB]/20" },
            { href: "/dashboard/notes", icon: Calendar, label: "New Note", color: "bg-[#64748B]/20" },
            { href: "/dashboard/games", icon: Zap, label: "Play Games", color: "bg-[#0047BB]/20" },
          ].map((action, i) => (
            <Link key={i} href={action.href}>
              <Card className="p-5 text-center hover:bg-[#1E293B] cursor-pointer group">
                <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-5 h-5 text-[#0047BB]" />
                </div>
                <p className="text-sm font-medium text-[#E2E8F0]">{action.label}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
