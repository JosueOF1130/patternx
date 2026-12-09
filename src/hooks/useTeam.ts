import { useMemo } from "react";
import { getLeaderboard, getMemberStats, type Period } from "../data/mockTeam";

export const useLeaderboard = (period: Period) => useMemo(() => getLeaderboard(period), [period]);
export const useMemberStats = (id: string, period: Period) => useMemo(() => getMemberStats(id, period), [id, period]);