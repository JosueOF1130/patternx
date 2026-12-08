import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClockIcon, MagnifyingGlassIcon, MapPinIcon, PhoneIcon } from "@phosphor-icons/react";
import ScriptButton from "../components/ScriptButton";
import { useLeads } from "../hooks/useLeads";
import { STATUS_LABEL, type LeadStatus } from "../data/mockLeads";

type Filter = "all" | LeadStatus;
const FILTERS: Filter[] = ["all", "new", "contacted", "info", "won", "lost"];

export default function Leads() {
  const { leads } = useLeads();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (filter === "all" || l.status === filter) &&
        (!q || `${l.name} ${l.city} ${l.phone}`.toLowerCase().includes(q))
    );
  }, [leads, filter, query]);

  const count = (f: Filter) => (f === "all" ? leads.length : leads.filter((l) => l.status === f).length);

  return (
    <>
      <div className="page-head">
        <h1>Leads</h1>
        <ScriptButton />
      </div>

      <label className="field">
        <MagnifyingGlassIcon size={20} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search business, city, or phone"
          aria-label="Search leads"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      <div className="segmented" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button key={f} className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : STATUS_LABEL[f]} {count(f)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="well muted">No leads match. Try a different search or status.</div>
      ) : (
        <ul className="lead-list">
          {visible.map((l) => (
            <li key={l.id} className="surface lead">
              <div className="lead__top">
                <h2><Link to={`/leads/${l.id}`} className="lead__link">{l.name}</Link></h2>
                <span className={`badge badge--${l.status}`}>{STATUS_LABEL[l.status]}</span>
              </div>
              <div className="lead__meta muted">
                <span><MapPinIcon size={16} aria-hidden="true" />{l.city}, {l.state}</span>
                <span>{l.list}</span>
              </div>
              <div className="lead__foot">
                {l.callback ? (
                  <span className="lead__callback stat--warn">
                    <ClockIcon size={16} aria-hidden="true" />{l.callback}
                  </span>
                ) : <span />}
                <a className="button" href={`tel:${l.phone.replace(/\D/g, "")}`} aria-label={`Call ${l.name}`}>
                  <PhoneIcon size={18} weight="duotone" aria-hidden="true" />Call
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}