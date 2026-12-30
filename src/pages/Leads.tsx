import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ClockIcon, MagnifyingGlassIcon, MapPinIcon, PhoneIcon, UploadSimpleIcon, UsersIcon } from "@phosphor-icons/react";
import ScriptButton from "../components/ScriptButton";
import { useLeads } from "../hooks/useLeads";
import { useUsers } from "../hooks/useTeam";
import { formatCallback, STATUS_LABEL, type LeadStatus } from "../data/leads";
import { useIsAdmin } from "../auth/AdminOnly";
import "../styles/bento.css";

type Filter = "all" | LeadStatus;
const FILTERS: Filter[] = ["all", "won", "lost", "new", "noanswer", "contacted", "info"];

export default function Leads() {
  const isAdmin = useIsAdmin();
  const { leads, loading } = useLeads();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const memberId = searchParams.get("member");

  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  // only admins may read the users collection — reps skip this entirely
  const users = useUsers(isAdmin);
  const members = useMemo(
    () => (users ?? []).filter((u) => u.role !== "admin"),
    [users]
  );
  const memberName = memberId ? members.find((m) => m.id === memberId)?.name : undefined;

  const memberLeads = useMemo(
    () => (memberId ? leads.filter((l) => l.assignedTo === memberId) : leads),
    [leads, memberId]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return memberLeads.filter(
      (l) =>
        (filter === "all" || l.status === filter) &&
        (!q || `${l.name} ${l.city} ${l.phone}`.toLowerCase().includes(q))
    );
  }, [memberLeads, filter, query]);

  const count = (f: Filter) =>
    f === "all" ? memberLeads.length : memberLeads.filter((l) => l.status === f).length;

  return (
    <div className="bento">
      {memberId && (
        <Link to="/team" className="back">← Back to team</Link>
      )}

      <div className="grid grid--summary">
        <header className="card card--hero">
          <div>
            <h1>{memberId ? `${memberName ?? "Member"}'s leads` : "Leads"}</h1>
            <p>{memberLeads.length} total</p>
          </div>
          <div className="hero-actions">
            {!isAdmin && <ScriptButton />}
            {isAdmin && (
              <Link className="button" to="/leads/import">
                <UploadSimpleIcon size={18} weight="duotone" aria-hidden="true" />Import leads
              </Link>
            )}
          </div>
        </header>

        

        

        <div className="filters" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`card tile tile--${f}`}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              <span className="tile__label">{f === "all" ? "All" : STATUS_LABEL[f]}</span>
              <span className="tile__count">{count(f)}</span>
            </button>
          ))}
        </div>

        
      </div>

      <div>
        <label className="card card--search">
          <MagnifyingGlassIcon size={20} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search business, city, or phone"
            aria-label="Search leads"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div>

        
        {/* Admin-only member selector */}
        {isAdmin && (
          <label className="card card--search">
            <UsersIcon size={20} aria-hidden="true" />
            <select
              aria-label="View leads by team member"
              value={memberId ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                navigate(v ? `/leads?member=${v}` : "/leads", { replace: true });
              }}
            >
              <option value="">All members</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      

      {loading ? (
        <p>Loading…</p>
      ) : visible.length === 0 ? (
        <div className="grid">
          <div className="card card--full">
            <p>{memberId ? "This member has no leads." : "No leads match. Try a different search or status."}</p>
          </div>
        </div>
      ) : (

        
        <ul className="grid grid--leads">
          {visible.map((l) => (
            <li key={l.id} className="card card--wide lead">
              <div className="lead__top">
                <h2><Link to={`/leads/${l.id}`} className="lead__link">{l.name}</Link></h2>
                <span className={`badge badge--${l.status}`}>{STATUS_LABEL[l.status]}</span>
              </div>
              <div className="lead__meta">
                <span><MapPinIcon size={16} aria-hidden="true" />{l.city}, {l.state}</span>
                <span>{l.list}</span>
              </div>
              <div className="lead__foot">
                {l.callback ? (
                  <span className="lead__callback">
                    <ClockIcon size={16} aria-hidden="true" />{formatCallback(l.callback)}
                  </span>
                ) : <span />}
                {!isAdmin && (
                  <a className="button" href={`tel:${l.phone.replace(/\D/g, "")}`} aria-label={`Call ${l.name}`}>
                    <PhoneIcon size={18} weight="duotone" aria-hidden="true" />Call
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}