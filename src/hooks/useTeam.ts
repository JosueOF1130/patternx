// src/hooks/useTeam.ts
import { useEffect, useMemo, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, Timestamp, where } from "firebase/firestore";
import { db } from "../db/Firebase"; // adjust if your config lives elsewhere
import { useAuth } from "../auth/AuthContext";
import { ensureProfile } from "./useProfile";
import type { LeaderRow, MemberStats, Period } from "../data/team";

type Member = { id: string; name: string; role: LeaderRow["role"] };
type Call = { uid: string; at: Date; conversation: boolean };

/** Call this wherever a call outcome is saved (e.g. Lead detail). */
// one record per rep per lead, so it can't be counted twice and is easy to remove
const callRef = (uid: string, leadId: string) => doc(db, "calls", `${uid}_${leadId}`);

export function logCall(uid: string, leadId: string, conversation: boolean) {
  return setDoc(callRef(uid, leadId), { uid, leadId, conversation, at: serverTimestamp() });
}

export function removeCall(uid: string, leadId: string) {
  return deleteDoc(callRef(uid, leadId));
}
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const isWorkday = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6;

function periodStart(period: Period, now: Date) {
  if (period === "today") return startOfDay(now);
  if (period === "week") return addDays(now, -((now.getDay() + 6) % 7)); // Monday
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function workdaysBetween(from: Date, to: Date) {
  let n = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) if (isWorkday(d)) n++;
  return Math.max(n, 1);
}

// Consecutive workdays with a call. Today only counts once you've made one.
function streak(calls: Call[], now: Date) {
  const days = new Set(calls.map((c) => c.at.toDateString()));
  let d = startOfDay(now);
  if (!days.has(d.toDateString())) d = addDays(d, -1);
  let n = 0;
  for (let i = 0; i < 90; i++, d = addDays(d, -1)) {
    if (days.has(d.toDateString())) n++;
    else if (isWorkday(d)) break;
  }
  return n;
}

function useTeamData() {
  const user = useAuth().user;
  const [members, setMembers] = useState<Member[] | null>(null);
  const [calls, setCalls] = useState<Call[] | null>(null);

  useEffect(() => {
    if (!user) return;
    ensureProfile(user).catch(console.error);

    const offUsers = onSnapshot(
      collection(db, "users"),
      (snap) => setMembers(snap.docs.map((d) => ({
        id: d.id,
        name: d.data().name ?? "Unnamed",
        role: d.data().role ?? "rep",
      }))),
      console.error
    );

    const since = Timestamp.fromDate(addDays(new Date(), -90));
    const offCalls = onSnapshot(
      query(collection(db, "calls"), where("at", ">=", since)),
      (snap) => setCalls(snap.docs.map((d) => {
        const data = d.data({ serverTimestamps: "estimate" });
        return { uid: data.uid, at: data.at.toDate(), conversation: !!data.conversation };
      })),
      console.error
    );

    return () => { offUsers(); offCalls(); };
  }, [user]);

  return { members, calls };
}

function buildBoard(members: Member[], calls: Call[], period: Period): LeaderRow[] {
  const now = new Date();
  const from = periodStart(period, now);
  const workdays = workdaysBetween(from, startOfDay(now));

  return members
    .map((m) => {
      const mine = calls.filter((c) => c.uid === m.id && c.at >= from);
      return {
        ...m,
        calls: mine.length,
        conversations: mine.filter((c) => c.conversation).length,
        perWorkday: Math.round((mine.length / workdays) * 10) / 10,
      };
    })
    .sort((a, b) => b.calls - a.calls || b.conversations - a.conversations || a.name.localeCompare(b.name));
}

export function useLeaderboard(period: Period): LeaderRow[] {
  const { members, calls } = useTeamData();
  return useMemo(
    () => (members && calls ? buildBoard(members, calls, period) : []),
    [members, calls, period]
  );
}

/** null = loading, undefined = no such member */
export function useMemberStats(id: string, period: Period): MemberStats | null | undefined {
  const { members, calls } = useTeamData();

  return useMemo(() => {
    if (!members || !calls) return null;
    const board = buildBoard(members, calls, period);
    const index = board.findIndex((r) => r.id === id);
    if (index === -1) return undefined;

    const now = new Date();
    const monthStart = periodStart("month", now);
    const month = calls.filter((c) => c.at >= monthStart && members.some((m) => m.id === c.uid));
    const daily = Array.from({ length: now.getDate() }, (_, i) => ({
      day: i + 1,
      calls: month.filter((c) => c.uid === id && c.at.getDate() === i + 1).length,
    }));

    return {
      ...board[index],
      rank: index + 1,
      teamSize: board.length,
      streakDays: streak(calls.filter((c) => c.uid === id), now),
      daily,
      teamAvgDaily: Math.round((month.length / members.length / now.getDate()) * 10) / 10,
    };
  }, [members, calls, id, period]);
}

/** Team members for admin views. Pass false to skip the read. null = not loaded. */
export function useUsers(enabled: boolean): Member[] | null {
  const [users, setUsers] = useState<Member[] | null>(null);

  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(
      collection(db, "users"),
      (snap) => setUsers(snap.docs.map((d) => ({
        id: d.id,
        name: d.data().name ?? "Unnamed",
        role: d.data().role ?? "rep",
      }))),
      console.error
    );
  }, [enabled]);

  return enabled ? users : null;
}