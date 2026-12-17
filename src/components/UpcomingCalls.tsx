import { Link } from "react-router-dom";
import { PhoneIcon } from "@phosphor-icons/react";
import { mockLeads, type Lead } from "../data/mockLeads"; // adjust path

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Reads "Today, 3:30 PM", "Tomorrow, 10:00 AM" or "Friday, 11:00 AM"
function parseCallback(text: string) {
  const [day, time] = text.split(", ");
  const match = time?.match(/(\d+):(\d+) (AM|PM)/);
  if (!match) return null;

  const date = new Date();
  let offset = 0;
  if (day === "Tomorrow") offset = 1;
  else if (day !== "Today") {
    const target = DAYS.indexOf(day);
    if (target < 0) return null;
    offset = (target - date.getDay() + 7) % 7 || 7;
  }
  date.setDate(date.getDate() + offset);
  date.setHours((Number(match[1]) % 12) + (match[3] === "PM" ? 12 : 0), Number(match[2]), 0, 0);
  return { date, offset, time };
}

type Call = { lead: Lead; date: Date; offset: number; time: string };

function getCalls(): Call[] {
  return mockLeads
    .filter((lead) => lead.status !== "won" && lead.status !== "lost")
    .flatMap((lead) => {
      const parsed = lead.callback ? parseCallback(lead.callback) : null;
      return parsed ? [{ lead, ...parsed }] : [];
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

function CallRow({ call }: { call: Call }) {
  const { lead, date, offset, time } = call;
  const missed = offset === 0 && date < new Date();
  return (
    <li className="call">
      <div className="call__who">
        <Link to={`/leads/${lead.id}`}><strong>{lead.name}</strong></Link>
        <span className={missed ? "call__time stat--warn" : "call__time muted"}>
          {offset > 0 && `${date.toLocaleDateString("en-US", { weekday: "short" })} `}
          {time}{missed && " · Missed"} · {lead.contact}
        </span>
      </div>
      <a className="button button--primary button--icon" href={`tel:${lead.phone}`}
        aria-label={`Call ${lead.name}`}>
        <PhoneIcon size={20} aria-hidden />
      </a>
    </li>
  );
}

export default function UpcomingCalls() {
  const calls = getCalls();
  const today = calls.filter((c) => c.offset === 0);
  const week = calls.filter((c) => c.offset > 0);
  const newCount = mockLeads.filter((l) => l.status === "new").length;

  return (
    <section className="grid grid--home" aria-label="Upcoming calls">
      <article className="card card--wide call-card--today">
        <h2>Today’s calls</h2>
        {today.length
          ? <ul className="call-list">{today.map((c) => <CallRow key={c.lead.id} call={c} />)}</ul>
          : <p>No calls scheduled today.</p>}
      </article>

      <article className="card card--wide card--link card--purple">
        <p className="goal__label ">New, not called</p>
        <p className="goal__value">{newCount}</p>
        <Link to="/leads">View leads</Link>
      </article>

      <article className="card card--wide">
        <h2>Rest of the week</h2>
        {week.length
          ? <ul className="call-list">{week.map((c) => <CallRow key={c.lead.id} call={c} />)}</ul>
          : <p>Nothing else scheduled.</p>}
      </article>
    </section>
  );
}