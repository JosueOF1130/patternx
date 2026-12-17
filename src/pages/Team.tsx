import { useState, type CSSProperties } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLeaderboard, useMemberStats } from "../hooks/useTeam";
import {
  CURRENT_USER_ID, PERIOD_LABEL, ROLE_LABEL,
  type LeaderRow, type MemberStats, type Period,
} from "../data/mockTeam";

import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const PERIODS: Period[] = ["today", "week", "month"];
const first = (name: string) => name.split(" ")[0] ?? name;
const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();




export default function Team() {
  const isAdmin = false as boolean; // TODO: read the role from the profile doc once the database exists
  const { memberId } = useParams();
  const targetId = memberId ?? CURRENT_USER_ID;
  const [period, setPeriod] = useState<Period>("month");

  const stats = useMemberStats(targetId, period);
  const board = useLeaderboard(period);

  // hooks first, then guards
  if (memberId && !isAdmin) return <Navigate to="/team" replace />;
  if (!stats) {
    return (
      <>
        <Link to="/team" className="back">Team</Link>
        <div className="grid"><div className="card card--full"><p>That team member doesn't exist.</p></div></div>
      </>
    );
  }

  const isYou = targetId === CURRENT_USER_ID;
  const who = isYou ? "Your" : `${first(stats.name)}'s`;
  const ahead = stats.rank > 1 ? board[stats.rank - 2] : undefined;
  const gap = ahead
    ? `${ahead.calls - stats.calls + 1} calls to pass ${first(ahead.name)}`
    : isYou ? "You're in the lead" : `${first(stats.name)} is in the lead`;

  return (
    <>
      {memberId && <Link to="/team" className="back">Team</Link>}

      <div className="page-head">
        <h1>{isYou ? "Team" : stats.name}</h1>
        <div className="segmented" role="group" aria-label="Period">
          {PERIODS.map((p) => (
            <button key={p} type="button" className="chip" aria-pressed={period === p} onClick={() => setPeriod(p)}>
              {PERIOD_LABEL[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid--stats">
        <section className="card card--hero">
          <p>{who} rank · {PERIOD_LABEL[period]}</p>
          <strong className="stat__value">#{stats.rank} <small>of {stats.teamSize}</small></strong>
          <p>{gap}</p>
        </section>

        <div className="card">
          <p>{who} calls</p>
          <strong className="stat__value">{stats.calls}</strong>
          <p>{PERIOD_LABEL[period]}</p>
        </div>

        <div className="card">
          <p>Streak</p>
          <strong className="stat__value">{stats.streakDays} <small>{stats.streakDays === 1 ? "day" : "days"}</small></strong>
          <p>Call every workday to keep it</p>
        </div>

        <div className="card card--wide">
          <p>Conversations</p>
          <strong className="stat__value">{stats.conversations}</strong>
          <p>Calls logged as a conversation</p>
        </div>

        <section className="card card--full card--static card--stack card--chart">
          <h2>{who} calls by day · {new Date().toLocaleString("en-US", { month: "long" })}</h2>
          <CallsChart stats={stats} youLabel={isYou ? "You" : first(stats.name)} />
        </section>

        <section className="card card--full card--static card--stack">
          <header className="board__head">
            <h2>Call leaderboard</h2>
            <span className="muted">{PERIOD_LABEL[period]}</span>
          </header>
          <Leaderboard rows={board} activeId={targetId} linkRows={isAdmin} />
        </section>
      </div>
    </>
  );
}

function Leaderboard({ rows, activeId, linkRows }: { rows: LeaderRow[]; activeId: string; linkRows: boolean }) {
  const top = rows[0]?.calls || 1; // avoid dividing by 0 when everyone has 0 calls

  return (
    <ol className="board">
      {rows.map((row, i) => {
        const active = row.id === activeId;
        const className = `board__row${active ? " board__row--active" : ""}`;
        const current = active ? ("true" as const) : undefined;
        const body = (
          <>
            <span className={`rank${i === 0 ? " rank--1" : ""}`}>{i + 1}</span>
            <span className="avatar" aria-hidden="true">{initials(row.name)}</span>
            <span className="board__who">
              <span className="board__name">
                {row.name}{row.id === CURRENT_USER_ID && " (You)"}
                {row.role !== "rep" && <span className="badge badge--role">{ROLE_LABEL[row.role]}</span>}
              </span>
              <span className="board__sub">{row.conversations} conversations · {row.perWorkday} per workday</span>
            </span>
            <span className="board__calls"><strong>{row.calls}</strong>calls</span>
            <div className="meter" style={{ "--value": `${(row.calls / top) * 100}%` } as CSSProperties} />
          </>
        );
        return (
          <li key={row.id}>
            {linkRows
              ? <Link className={className} to={`/team/${row.id}`} aria-current={current}>{body}</Link>
              : <div className={className} aria-current={current}>{body}</div>}
          </li>
        );
      })}
    </ol>
  );
}


function CallsChart({ stats, youLabel }: { stats: MemberStats; youLabel: string }) {
  const data = stats.daily.map((d) => ({ day: String(d.day), you: d.calls, avg: stats.teamAvgDaily }));
  const summary = `Calls per day for ${youLabel}: ${stats.daily.map((d) => d.calls).join(", ")}. Team average is ${stats.teamAvgDaily} per day.`;
  const tick = { fill: "var(--bento-color-text-muted)", fontSize: 12 };

  return (
    <figure className="chart">
      <figcaption className="chart__legend">
        <span><i className="dot dot--you" aria-hidden="true" />{youLabel}</span>
        <span><i className="dot dot--avg" aria-hidden="true" />Team average per person ({stats.teamAvgDaily})</span>
      </figcaption>

      <div className="chart__plot" role="img" aria-label={summary}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="callsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--bento-color-text)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--bento-color-text)" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} stroke="rgba(128,128,128,0.25)" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={tick} />
            <YAxis width={32} tickLine={false} axisLine={false} tick={tick} />
            <Tooltip
              cursor={{ stroke: "rgba(128,128,128,0.4)" }}
              contentStyle={{
                background: "var(--bento-color-surface)",
                color: "var(--bento-color-text)",
                border: "1px solid var(--bento-color-border)",
                borderRadius: 12,
                boxShadow: "var(--bento-shadow-default-raised)",
              }}
              labelFormatter={(d) => `Day ${d}`}
              formatter={(v, name) => [v, name === "you" ? youLabel : "Team average"]}
            />

            <Area
              type="monotone" dataKey="you"
              stroke="var(--bento-color-text)" strokeWidth={3} strokeLinecap="round"
              fill="url(#callsFill)"
              dot={{ r: 4, fill: "var(--bento-color-surface)", stroke: "var(--bento-color-text)", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone" dataKey="avg"
              stroke="var(--bento-color-secondary)" strokeWidth={3} strokeLinecap="round"
              dot={false} activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}