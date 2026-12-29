import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../db/Firebase";
import type { LeaderRow, MemberStats, Period, Role } from "../data/team";

// null = still loading
function useMembers() {
  const [members, setMembers] = useState<{ id: string; name: string; role: Role }[] | null>(null);

  useEffect(
    () =>
      onSnapshot(
        collection(db, "users"),
        (snap) => setMembers(snap.docs.map((d) => ({ id: d.id, name: d.data().name, role: d.data().role }))),
        () => setMembers([]),
      ),
    [],
  );

  return members;
}

// Stats stay at 0 until calls are saved in Firestore
const toRow = (m: { id: string; name: string; role: Role }): LeaderRow => ({
  ...m, calls: 0, conversations: 0, perWorkday: 0,
});

export function useLeaderboard(_period: Period): LeaderRow[] {
  const members = useMembers();
  return useMemo(
    () => (members ?? []).map(toRow).sort((a, b) => b.calls - a.calls || a.name.localeCompare(b.name)),
    [members],
  );
}

export function useMemberStats(id: string, period: Period): MemberStats | null | undefined {
  const members = useMembers();
  const board = useLeaderboard(period);
  if (!members) return null;

  const index = board.findIndex((r) => r.id === id);
  if (index < 0) return undefined;

  return { ...board[index]!, rank: index + 1, teamSize: board.length, streakDays: 0, daily: [], teamAvgDaily: 0 };
}


// Returns all users, or null while loading.
// Pass enabled=false to skip subscribing entirely (e.g. for non-admins,
// who aren't allowed to read the whole users collection).
export function useUsers(enabled: boolean) {
  const [users, setUsers] = useState<{ id: string; name: string; role: Role }[] | null>(null);

  useEffect(() => {
    if (!enabled) {
      setUsers(null);
      return;
    }
    return onSnapshot(
      collection(db, "users"),
      (snap) => setUsers(snap.docs.map((d) => ({ id: d.id, name: d.data().name, role: d.data().role }))),
      () => setUsers([]),
    );
  }, [enabled]);

  return users;
}