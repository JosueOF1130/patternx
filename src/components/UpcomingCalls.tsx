import { Link } from "react-router-dom";
import { PhoneIcon } from "@phosphor-icons/react";
import { useLeads } from "../hooks/useLeads";
import type { Lead } from "../data/leads";

type Call = { lead: Lead; date: Date; offset: number; time: string };

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

// Open leads with a callback in the next 7 days, plus overdue ones
function getCalls(leads: Lead[]): Call[] {
  const today = startOfDay(new Date());
  return leads
    .filter((l) => l.callback && l.status !== "won" && l.status !== "lost")
    .map((lead) => {
      const date = new Date(lead.callback!);
      const offset = Math.round((startOfDay(date) - today) / 86_400_000);
      const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      return { lead, date, offset, time };
    })
    .filter((c) => c.offset <= 6)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

function CallRow({ call }: { call: Call }) {
  const { lead, date, offset, time } = call;
  const missed = date < new Date();
  return (
    <li className="row">
      <div className="row__text">
        <Link to={`/leads/${lead.id}`}><strong>{lead.name}</strong></Link>
        <span className={missed ? "small stat--warn" : "small muted"}>
          {offset !== 0 && `${date.toLocaleDateString("en-US", { weekday: "short" })} `}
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
  const { leads } = useLeads();
  const calls = getCalls(leads);
  const today = calls.filter((c) => c.offset <= 0);
  const week = calls.filter((c) => c.offset > 0);
  const newCount = leads.filter((l) => l.status === "new").length;

  return (
    <section className="stack" aria-label="Upcoming calls">
      <article className="panel">
        <h2>Today’s calls</h2>
        {today.length
          ? <ul className="rows">{today.map((c) => <CallRow key={c.lead.id} call={c} />)}</ul>
          : <p>No calls scheduled today.</p>}
      </article>

      <article className="panel">
        <p className="small">New, not called</p>
        <p className="goal-value">{newCount}</p>
        <Link to="/leads">View leads</Link>
      </article>

      <article className="panel">
        <h2>Rest of the week</h2>
        {week.length
          ? <ul className="rows">{week.map((c) => <CallRow key={c.lead.id} call={c} />)}</ul>
          : <p>Nothing else scheduled.</p>}
      </article>
    </section>
  );
}