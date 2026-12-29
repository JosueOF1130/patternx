import { useMemo, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftIcon, UploadSimpleIcon, WarningIcon } from "@phosphor-icons/react";
import { addLeads, useLeads } from "../hooks/useLeads";
import { useLeaderboard } from "../hooks/useTeam"; // members come from the same source as the leaderboard
import { WEBSITE_LABEL } from "../data/leads";
import {
  ISSUE_LABEL,
  buildRows,
  normalizePhone,
  readTable,
  toLead,
  type ImportRow,
} from "../lib/importLeads";

export default function ImportLeads() {
  const navigate = useNavigate();
  const { leads } = useLeads();
  const members = useLeaderboard("month");

  const [rows, setRows] = useState<ImportRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [memberId, setMemberId] = useState(""); // who receives every lead in this import
  const [error, setError] = useState("");

  const included = useMemo(() => rows.filter((r) => r.include), [rows]);
  const flagged = included.filter((r) => r.issues.length > 0).length;
  const member = members.find((m) => m.id === memberId);
  const canImport = included.length > 0 && !!member;

  const toggle = (id: number, include: boolean) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, include } : r)));

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;
    setError("");
    try {
      const table = await readTable(file);
      const existing = new Set(leads.map((l) => normalizePhone(l.phone)));
      const parsed = buildRows(table, existing);
      if (!parsed.length) {
        setRows([]);
        setError("No leads found in that file. Check that it has a business name and phone column.");
        return;
      }
      setRows(parsed);
      setFileName(file.name);
    } catch {
      setError("Couldn't read that file. In Google Sheets use File > Download > CSV, then try again.");
    }
  }

  async function onImport() {
    if (!member) return;
    const batch = Date.now().toString(36);
    try {
      await addLeads(included.map((r) => ({ ...toLead(r, batch, member.id), assignedTo: member.id })));
      navigate("/leads");
    } catch {
      setError("Import failed. Check your connection and try again.");
    }
  }

  return (
    <div className="page">
      <Link to="/leads" className="back"><ArrowLeftIcon size={20} aria-hidden="true" />Leads</Link>

      <div className="stack">
        <header className="page-title">
          <div>
            <h1>Import leads</h1>
            <p>{rows.length ? `${fileName} · ${rows.length} rows` : "Upload a CSV exported from Google Sheets"}</p>
          </div>
          <label className="button button--secondary file-button">
            <UploadSimpleIcon size={18} weight="duotone" aria-hidden="true" />
            {rows.length ? "Choose another file" : "Choose file"}
            <input type="file" accept=".csv,.tsv,text/csv" onChange={onFile} />
          </label>
        </header>

        <section className="panel">
          <h2>Who gets these leads?</h2>
          <label className="form-field">
            <span className="form-field__label">Team member</span>
            <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">Choose a team member</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
        </section>
      </div>

      {error && <p role="alert" className="stat--warn">{error}</p>}

      {rows.length === 0 && !error && (
        <div className="empty muted">Nothing uploaded yet. You'll preview every lead here before anything is added.</div>
      )}

      {rows.length > 0 && (
        <>
          <ul className="rows">
            {rows.map((r) => (
              <li key={r.id} className={`panel import-row${r.include ? "" : " import-row--off"}`}>
                <input
                  type="checkbox"
                  checked={r.include}
                  aria-label={`Include ${r.lead.name}`}
                  onChange={(e) => toggle(r.id, e.target.checked)}
                />
                <div className="import-row__main">
                  <strong className="import-row__name">{r.lead.name}</strong>
                  <div className="import-row__meta">
                    <span>{[r.lead.city, r.lead.state].filter(Boolean).join(", ") || "No city"}</span>
                    <span>{r.lead.phone}</span>
                    {r.lead.websiteStatus && <span>{WEBSITE_LABEL[r.lead.websiteStatus]}</span>}
                    {r.lead.category && <span>{r.lead.category}</span>}
                  </div>
                  {r.issues.map((i) => (
                    <span key={i} className="import-row__issue stat--warn">
                      <WarningIcon size={16} weight="duotone" aria-hidden="true" />{ISSUE_LABEL[i]}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <div className="panel import-bar">
            <p role="status">
              {included.length} will import{member ? ` for ${member.name}` : ""} · {rows.length - included.length} skipped
              {flagged > 0 && ` · ${flagged} need a look`}
              {!member && " · choose a team member first"}
            </p>
            <button type="button" className="button button--primary" disabled={!canImport} onClick={onImport}>
              Import {included.length} leads
            </button>
          </div>
        </>
      )}
    </div>
  );
}