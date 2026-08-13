"use client";

import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { mockAchievements } from "@/lib/mock-data";
import {
  Trophy,
  Zap,
  Flame,
  Database,
  Star,
  Moon,
  FileText,
  Users,
  Bug,
  Terminal,
  BookOpen,
  Award,
  Lock,
  CheckCircle2,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  trophy: Trophy,
  zap: Zap,
  flame: Flame,
  database: Database,
  star: Star,
  moon: Moon,
  "file-text": FileText,
  users: Users,
  bug: Bug,
  terminal: Terminal,
  "book-open": BookOpen,
  award: Award,
};

export default function AchievementsPage() {
  const unlocked = mockAchievements.filter((a) => a.unlocked);
  const locked = mockAchievements.filter((a) => !a.unlocked);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Achievements</h1>
        <p className="text-sm text-white/40 mt-1">Collect badges and track your accomplishments.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <Trophy className="w-5 h-5 text-amber-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{unlocked.length}</p>
          <p className="text-xs text-white/40">Unlocked</p>
        </Card>
        <Card className="p-4 text-center">
          <Lock className="w-5 h-5 text-white/40 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{locked.length}</p>
          <p className="text-xs text-white/40">Locked</p>
        </Card>
        <Card className="p-4 text-center">
          <Award className="w-5 h-5 text-purple-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">
            {Math.round((unlocked.length / mockAchievements.length) * 100)}%
          </p>
          <p className="text-xs text-white/40">Complete</p>
        </Card>
      </div>

      {/* Unlocked */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlocked Badges
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {unlocked.map((achievement) => {
            const Icon = iconMap[achievement.icon] || Trophy;
            return (
              <Card key={achievement.id} className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white">{achievement.name}</h3>
                    <p className="text-xs text-white/40 mt-0.5">{achievement.description}</p>
                    <p className="text-[10px] text-emerald-400 mt-1">Earned {achievement.date}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Locked */}
      <div>
        <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Lock className="w-4 h-4 text-white/40" /> Locked Badges
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {locked.map((achievement) => {
            const Icon = iconMap[achievement.icon] || Trophy;
            return (
              <Card key={achievement.id} className="p-5 opacity-60 hover:opacity-80 transition-opacity">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-white/30" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white/60">{achievement.name}</h3>
                    <p className="text-xs text-white/30 mt-0.5">{achievement.description}</p>
                    {achievement.progress !== undefined && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-white/30">Progress</span>
                          <span className="text-[10px] text-white/30">{achievement.progress}%</span>
                        </div>
                        <Progress value={achievement.progress} color="#8b5cf6" size="sm" />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
