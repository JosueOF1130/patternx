export type Period = "today" | "week" | "month";
export type Role = "rep" | "director" | "admin";

export interface LeaderRow {
  id: string; name: string; role: Role;
  calls: number; conversations: number; perWorkday: number;
}
export interface MemberStats extends LeaderRow {
  rank: number; teamSize: number; streakDays: number;
  daily: { day: number; calls: number }[]; teamAvgDaily: number;
}

export const PERIOD_LABEL: Record<Period, string> = { today: "Today", week: "This week", month: "This month" };
export const ROLE_LABEL: Record<Role, string> = { rep: "Rep", director: "Director", admin: "Admin" };