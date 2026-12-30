import { useState, type SyntheticEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, CheckCircleIcon, NotePencilIcon, PhoneIcon } from "@phosphor-icons/react";
import { saveLead, useLead } from "../hooks/useLeads";
import { STATUS_LABEL, type Lead, type LeadStatus } from "../data/leads";
import CallbackPicker from "../components/CallbackPicker";
import { logCall, removeCall } from "../hooks/useTeam";
import { useAuth } from "../auth/AuthContext";
import { useIsAdmin } from "../auth/AdminOnly";



const STATUSES = Object.keys(STATUS_LABEL) as LeadStatus[];
const NOT_TALKED: LeadStatus[] = ["new", "noanswer"];
const LISTS = ["Mobile Detailers", "Auto Repair", "Tint Shops", "Car Washes", "Body Shops", "Snow Removal"];
const same = (a: Lead, b: Lead) => JSON.stringify(a) === JSON.stringify(b);

export default function LeadDetail() {

  
  const { id } = useParams();
  const lead = useLead(id);

  if (lead === null) return <p>Loading…</p>;
  if (!lead) {
    return (
      <>
        <Link to="/leads" className="back"><ArrowLeftIcon size={20} aria-hidden="true" />Leads</Link>
        <div className="stack">
          <div className="panel">
            <p>That lead doesn't exist. Go back to the list and pick another.</p>
          </div>
        </div>
      </>
    );
}
  return <LeadForm key={lead.id} initial={lead} />;
}


function LeadForm({ initial }: { initial: Lead }) {
  const { user } = useAuth();
const isAdmin = useIsAdmin();
  const [saved, setSaved] = useState<Lead>(initial); // last saved version
  const [draft, setDraft] = useState<Lead>(initial); // what the form currently shows
  const [noteText, setNoteText] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const [resets, setResets] = useState(0); // remounts the picker on discard
  const [error, setError] = useState("");
  const dirty = !same(saved, draft);

  function update<K extends keyof Lead>(key: K, value: Lead[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setJustSaved(false);
  }

  async function onSave(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await saveLead(draft, saved.status);
      setSaved(draft);
      setJustSaved(true);
      
const wasTalked = !NOT_TALKED.includes(saved.status);
const isTalked = !NOT_TALKED.includes(draft.status);

if (!isAdmin && wasTalked !== isTalked) {
  (isTalked ? logCall(user!.uid, draft.id, true) : removeCall(user!.uid, draft.id))
    .catch(() => setError("Saved, but the call count couldn't be updated."));
}

    } catch {
      setError("Couldn't save. Try again.");
    }
  }

  function onDiscard() {
    setDraft(saved);
    setResets((n) => n + 1);
    setJustSaved(false);
  }

  function addNote() {
    const text = noteText.trim();
    if (!text) return;
    update("notes", [{ text, at: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }) }, ...(draft.notes ?? [])]);
    setNoteText("");
  }

return (
  <div className="page">
    <Link to="/leads" className="back"><ArrowLeftIcon size={20} aria-hidden="true" />Leads</Link>

    <form className="stack" onSubmit={onSave}>
      <header className="page-title">
        <div className="page-title">
          <h1>{saved.name || "Untitled lead"}</h1>
          <span className={`badge badge--${draft.status}`}>{STATUS_LABEL[draft.status]}</span>
        </div>
        <a className="button" href={`tel:${draft.phone.replace(/\D/g, "")}`} aria-label={`Call ${saved.name}`}>
          <PhoneIcon size={18} weight="duotone" aria-hidden="true" />Call
        </a>
      </header>

      <section className="panel">
        <h2>Status</h2>
        <div className="segmented" role="group" aria-label="Lead status">
          {STATUSES.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={draft.status === s} onClick={() => update("status", s)}>
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Details</h2>
          <div className="fields">
            <label className="form-field fields__full">
              <span className="form-field__label">Business name</span>
              <input className="input" value={draft.name} onChange={(e) => update("name", e.target.value)} />
            </label>
            <label className="form-field">
              <span className="form-field__label">Contact name</span>
              <input className="input" value={draft.contact ?? ""} onChange={(e) => update("contact", e.target.value)} />
            </label>
            <label className="form-field">
              <span className="form-field__label">Phone</span>
              <input className="input" type="tel" value={draft.phone} onChange={(e) => update("phone", e.target.value)} />
            </label>
            <label className="form-field fields__full">
              <span className="form-field__label">Email</span>
              <input className="input" type="email" value={draft.email ?? ""} onChange={(e) => update("email", e.target.value)} />
            </label>
            <label className="form-field">
              <span className="form-field__label">City</span>
              <input className="input" value={draft.city} onChange={(e) => update("city", e.target.value)} />
            </label>
            <label className="form-field">
              <span className="form-field__label">State</span>
              <input className="input" value={draft.state} maxLength={2} onChange={(e) => update("state", e.target.value.toUpperCase())} />
            </label>
            <label className="form-field fields__full">
              <span className="form-field__label">List</span>
              <select className="input" value={draft.list} onChange={(e) => update("list", e.target.value)}>
                {LISTS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
              <CallbackPicker
                key={resets}
                value={draft.callback || null}
                onChange={(iso) => update("callback", iso ?? "")}
              />
          </div>
      </section>

      <section className="panel">
        <h2>Notes</h2>
        <label className="form-field">
          <span className="form-field__label">New note</span>
          <textarea className="input" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
        </label>
        <div>
          <button type="button" className="button" onClick={addNote} disabled={!noteText.trim()}>
            <NotePencilIcon size={18} weight="duotone" aria-hidden="true" />Add note
          </button>
        </div>
        {(draft.notes ?? []).length === 0 ? (
          <p className="empty">No notes yet. Add one after your next call.</p>
        ) : (
          <ul className="rows">
            {(draft.notes ?? []).map((n, i) => (
              <li key={i} className="row">
                <span>{n.text}</span>
                <span className="muted">{n.at}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="panel actions">
        <button className="button button--primary" type="submit" disabled={!dirty}>Save changes</button>
        <button className="button button--secondary" type="button" onClick={onDiscard} disabled={!dirty}>Discard changes</button>
        {error && <p role="alert" className="form-error">{error}</p>}
        <p role="status" className="notice stat--up">
          {justSaved && (<><CheckCircleIcon size={20} weight="duotone" aria-hidden="true" />Saved.</>)}
        </p>
      </div>
    </form>
  </div>
);
}