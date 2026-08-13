"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/components/AuthProvider";
import { useUserProfile } from "@/lib/useUserProfile";
import {
  User,
  Mail,
  Trophy,
  Flame,
  Clock,
  Zap,
  Settings,
  LogOut,
  Camera,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { profile, loading } = useUserProfile();
  const router = useRouter();
  const firstName = user?.user_metadata?.first_name || user?.email?.split("@")[0] || "Student";
  const lastName = user?.user_metadata?.last_name || "";
  const fullName = user?.user_metadata?.full_name || `${firstName} ${lastName}`.trim();
  const email = user?.email || "N/A";

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const xpForNextLevel = profile.level * 500;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#E2E8F0]">Profile</h1>
        <p className="text-sm text-[#64748B] mt-1">Manage your account and view your stats.</p>
      </div>

      {/* Profile Card */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative">
            <Avatar name={fullName} size="lg" />
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0047BB] flex items-center justify-center text-white hover:scale-110 transition-transform">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-[#E2E8F0]">{fullName}</h2>
            <p className="text-sm text-[#64748B]">IT Student at Wesleyan University Philippines</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="primary">Level {profile.level}</Badge>
              <Badge variant="success">{profile.learning_streak} Day Streak</Badge>
            </div>
          </div>
          <Button variant="secondary" size="sm">
            <Settings className="w-3.5 h-3.5" /> Edit Profile
          </Button>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: "Study Hours", value: `${profile.study_hours}h`, color: "text-[#0047BB]" },
          { icon: Flame, label: "Streak", value: `${profile.learning_streak} Days`, color: "text-orange-400" },
          { icon: Zap, label: "Total XP", value: profile.xp_points.toLocaleString(), color: "text-amber-400" },
        ].map((stat, i) => (
          <Card key={i} className="p-4 text-center">
            <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
            <p className="text-xl font-bold text-[#E2E8F0]">{stat.value}</p>
            <p className="text-xs text-[#64748B]">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Level Progress */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#E2E8F0]">Level Progress</h3>
          <Badge variant="warning">Level {profile.level}</Badge>
        </div>
        <div className="flex items-center gap-4 mb-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <div className="flex-1">
            <Progress value={profile.xp_points} max={xpForNextLevel} color="#0047BB" size="md" />
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>{profile.xp_points} XP</span>
          <span>{xpForNextLevel - profile.xp_points} XP to Level {profile.level + 1}</span>
        </div>
      </Card>

      {/* Subject Progress */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-[#E2E8F0] mb-4">Subject Progress</h3>
        <div className="space-y-4">
          {[
            { subject: "Programming", progress: profile.programming_progress, color: "#0047BB" },
            { subject: "Database", progress: profile.database_progress, color: "#64748B" },
            { subject: "Networking", progress: profile.networking_progress, color: "#0047BB" },
          ].map((item, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-[#64748B]">{item.subject}</span>
                <span className="text-xs font-medium text-[#E2E8F0]">{item.progress}%</span>
              </div>
              <Progress value={item.progress} color={item.color} size="sm" />
            </div>
          ))}
        </div>
      </Card>

      {/* Account */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-[#E2E8F0] mb-4">Account Details</h3>
        <div className="space-y-3">
          {[
            { icon: User, label: "Name", value: fullName },
            { icon: Mail, label: "Email", value: email },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#1E293B]/50">
              <item.icon className="w-4 h-4 text-[#64748B]" />
              <div>
                <p className="text-[10px] text-[#64748B]">{item.label}</p>
                <p className="text-sm text-[#E2E8F0]">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-[#475569]/30">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </Card>
    </div>
  );
}
