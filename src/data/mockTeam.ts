export type Period = "today" | "week" | "month";
export type Role = "rep" | "director" | "admin";

export interface LeaderRow {
  id: string; name: string; role: Role;
  calls: number; conversations: number; perWorkday: number;
}
export interface MemberStats extends LeaderRow {
  rank: number; teamSize: number; streakDays: number;
  daily: { day: number; calls: number }[]; teamAvgDaily: number;
  email: string; phone: string; since: string;
}

interface Member {
  id: string; name: string; role: Role;
  monthCalls: number; monthConversations: number; streakDays: number;
  email: string; phone: string; since: string;
}
export const CURRENT_USER_ID = "u2"; // TODO: replace with the signed-in user's id
export const PERIOD_LABEL: Record<Period, string> = { today: "Today", week: "This week", month: "This month" };
export const ROLE_LABEL: Record<Role, string> = { rep: "Rep", director: "Director", admin: "Admin" };

interface Member { id: string; name: string; role: Role; monthCalls: number; monthConversations: number; streakDays: number }

const MEMBERS: Member[] = [
  { id: "u1", name: "Maya Chen",     role: "rep",      monthCalls: 465, monthConversations: 102, streakDays: 14, email: "maya.chen@example.com",     phone: "(555) 010-0101", since: "Mar 2024" },
  { id: "u2", name: "Sam Carter",    role: "rep",      monthCalls: 393, monthConversations: 59,  streakDays: 9,  email: "sam.carter@example.com",    phone: "(555) 010-0102", since: "Jun 2024" },
  { id: "u3", name: "Diego Alvarez", role: "rep",      monthCalls: 115, monthConversations: 24,  streakDays: 3,  email: "diego.alvarez@example.com", phone: "(555) 010-0103", since: "Sep 2024" },
  { id: "u4", name: "Priya Nair",    role: "director", monthCalls: 81,  monthConversations: 12,  streakDays: 5,  email: "priya.nair@example.com",    phone: "(555) 010-0104", since: "Jan 2023" },
  { id: "u5", name: "Jordan Lee",    role: "rep",      monthCalls: 67,  monthConversations: 26,  streakDays: 2,  email: "jordan.lee@example.com",    phone: "(555) 010-0105", since: "Nov 2024" },
  { id: "u6", name: "Taylor Brooks", role: "rep",      monthCalls: 0,   monthConversations: 0,   streakDays: 0,  email: "taylor.brooks@example.com", phone: "(555) 010-0106", since: "Dec 2024" },
  { id: "u7", name: "Chris Walker",  role: "rep",      monthCalls: 0,   monthConversations: 0,   streakDays: 0,  email: "chris.walker@example.com",  phone: "(555) 010-0107", since: "Dec 2024" },
  { id: "u8", name: "Riley Morgan",  role: "rep",      monthCalls: 0,   monthConversations: 0,   streakDays: 0,  email: "riley.morgan@example.com",  phone: "(555) 010-0108", since: "Dec 2024" },
];
const FACTOR: Record<Period, number> = { today: 0.04, week: 0.25, month: 1 };
const WORKDAYS: Record<Period, number> = { today: 1, week: 5, month: 7 };
const DAYS = [1, 2, 3, 4, 7, 8, 9];
const SHAPE = [0.2, 0.13, 0.06, 0.19, 0.15, 0.19, 0.08]; // how a month's calls spread over DAYS

export function getLeaderboard(period: Period): LeaderRow[] {
  return MEMBERS.map((m) => {
    const calls = Math.round(m.monthCalls * FACTOR[period]);
    const conversations = Math.round(m.monthConversations * FACTOR[period]);
    return {
      id: m.id, name: m.name, role: m.role, calls, conversations,
      perWorkday: Math.round((calls / WORKDAYS[period]) * 10) / 10,
    };
  }).sort((a, b) => b.calls - a.calls);
}

export function getMemberStats(id: string, period: Period): MemberStats | undefined {
  const board = getLeaderboard(period);
  const idx = board.findIndex((r) => r.id === id);
  const row = board[idx];
  const member = MEMBERS.find((m) => m.id === id);
  if (!row || !member) return undefined;

  const teamMonthCalls = MEMBERS.reduce((sum, m) => sum + m.monthCalls, 0);
  return {
    ...row,
    rank: idx + 1,
    teamSize: board.length,
    streakDays: member.streakDays,
    email: member.email,
    phone: member.phone,
    since: member.since,
    daily: DAYS.map((day, i) => ({ day, calls: Math.round(member.monthCalls * (SHAPE[i] ?? 0)) })),
    teamAvgDaily: Math.round((teamMonthCalls / MEMBERS.length / DAYS.length) * 10) / 10,
    
  };
}