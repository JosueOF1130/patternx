// src/hooks/useProfile.ts
import { useEffect, useState } from "react";
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "../db/Firebase";

export type Profile = { name: string; role: string; photo?: string };

/** Creates users/{uid} the first time, so everyone shows on the leaderboard. */
export async function ensureProfile(user: User) {
  const ref = doc(db, "users", user.uid);
  if ((await getDoc(ref)).exists()) return;
  await setDoc(ref, {
    name: user.displayName || user.email?.split("@")[0] || "New member",
    role: "rep",
  });
}

export function useProfile(user: User) {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    ensureProfile(user).catch(console.error);
    return onSnapshot(
      doc(db, "users", user.uid),
      (snap) => setProfile((snap.data() as Profile | undefined) ?? null),
      console.error
    );
  }, [user]);

  const save = (changes: Partial<Pick<Profile, "name" | "photo">>) =>
    updateDoc(doc(db, "users", user.uid), changes);

  return { profile, save };
}