"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  study_hours: number;
  learning_streak: number;
  xp_points: number;
  level: number;
  programming_progress: number;
  database_progress: number;
  networking_progress: number;
  last_login_date: string | null;
  created_at: string;
}

const defaultProfile: UserProfile = {
  id: "",
  first_name: "",
  last_name: "",
  email: "",
  study_hours: 0,
  learning_streak: 0,
  xp_points: 0,
  level: 1,
  programming_progress: 0,
  database_progress: 0,
  networking_progress: 0,
  last_login_date: null,
  created_at: "",
};

function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getYesterdayStr(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function useUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error || !data) {
        setLoading(false);
        return;
      }

      const today = getTodayStr();
      const yesterday = getYesterdayStr();
      const lastLogin = data.last_login_date;

      let newStreak = data.learning_streak;
      let needsUpdate = false;

      if (lastLogin === today) {
        // Already logged in today
      } else if (lastLogin === yesterday) {
        newStreak = data.learning_streak + 1;
        needsUpdate = true;
      } else {
        newStreak = 1;
        needsUpdate = true;
      }

      if (needsUpdate) {
        const { error: updateError } = await supabase
          .from("user_profiles")
          .update({
            learning_streak: newStreak,
            last_login_date: today,
          })
          .eq("id", user.id);

        if (!updateError) {
          data.learning_streak = newStreak;
          data.last_login_date = today;
        }
      }

      setProfile(data);
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  const refreshProfile = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    if (data) setProfile(data);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const { error } = await supabase
      .from("user_profiles")
      .update(updates)
      .eq("id", user.id);
    if (!error) {
      setProfile((prev) => ({ ...prev, ...updates }));
    }
  };

  return { profile, loading, refreshProfile, updateProfile };
}
