import { useState, type SyntheticEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, CheckCircleIcon, InfoIcon, NotePencilIcon, PhoneIcon } from "@phosphor-icons/react";
import { useLead } from "../hooks/useLeads";
import { STATUS_LABEL, type Lead, type LeadStatus } from "../data/mockLeads";
// import ScriptButton from "../components/ScriptButton";

const STATUSES = Object.keys(STATUS_LABEL) as LeadStatus[];
const LISTS = ["Mobile Detailers", "Auto Repair", "Tint Shops", "Car Washes", "Body Shops", "Snow Removal"];
const same = (a: Lead, b: Lead) => JSON.stringify(a) === JSON.stringify(b);

export default function LeadDetail() {
  const { id } = useParams();
  const lead = useLead(id);

  if (!lead) {
    return (
      <>
        <Link to="/leads" className="back"><ArrowLeftIcon size={20} aria-hidden="true" />Leads</Link>
        <div className="grid">
          <div className="card card--full">
            <p>That lead doesn't exist. Go back to the list and pick another.</p>
          </div>
        </div>
      </>
    );
}
  return <LeadForm initial={lead} />;
}

function LeadForm({ initial }: { initial: Lead }) {
  const [saved, setSaved] = useState<Lead>(initial); // what "Save" last committed (local only)
  const [draft, setDraft] = useState<Lead>(initial); // what the form currently shows
  const [noteText, setNoteText] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const dirty = !same(saved, draft);

  function update<K extends keyof Lead>(key: K, value: Lead[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    setJustSaved(false);
  }

  function onSave(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO(firestore): updateDoc(doc(db, "leads", draft.id), { ...draft })
    setSaved(draft);
    setJustSaved(true);
  }

  function onDiscard() {
    setDraft(saved);
    setJustSaved(false);
  }

  function addNote() {
    const text = noteText.trim();
    if (!text) return;
    update("notes", [{ text, at: "Just now" }, ...(draft.notes ?? [])]);
    setNoteText("");
  }

  // inside LeadForm(), replace the return
return (
  <>
    <Link to="/leads" className="back"><ArrowLeftIcon size={20} aria-hidden="true" />Leads</Link>

    <form className="grid grid--detail" onSubmit={onSave}>
      <header className="card card--hero">
        <div className="detail-hero__title">
          <h1>{saved.name || "Untitled lead"}</h1>
          <span className={`badge badge--${draft.status}`}>{STATUS_LABEL[draft.status]}</span>
        </div>
        <a className="button" href={`tel:${draft.phone.replace(/\D/g, "")}`} aria-label={`Call ${saved.name}`}>
          <PhoneIcon size={18} weight="duotone" aria-hidden="true" />Call
        </a>
        {/* <ScriptButton />  */}
      </header>

      <div className="card card--wide card--notice">
        <InfoIcon  size={20} aria-hidden="true" />
        <p>Demo mode: edits stay on this page and reset when you leave it.</p>
      </div>

      <section className="card card--wide card--stack">
        <h2>Status</h2>
        <div className="segmented" role="group" aria-label="Lead status">
          {STATUSES.map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={draft.status === s} onClick={() => update("status", s)}>
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </section>

      <section className="card card--wide card--stack">
        <h2>Details</h2>
          <div className="form-grid">
            <label className="form-field form-grid__full">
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
            <label className="form-field form-grid__full">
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
            <label className="form-field">
              <span className="form-field__label">List</span>
              <select className="input" value={draft.list} onChange={(e) => update("list", e.target.value)}>
                {LISTS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span className="form-field__label">Callback</span>
              <input
                className="input"
                placeholder="Example: Tomorrow, 10:00 AM"
                value={draft.callback ?? ""}
                onChange={(e) => update("callback", e.target.value || undefined)}
              />
            </label>
          </div>
      </section>

      <section className="card card--wide card--stack">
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
          <p className="well">No notes yet. Add one after your next call.</p>
        ) : (
          <ul className="well note-list">
            {(draft.notes ?? []).map((n, i) => (
              <li key={i} className="note">
                <span>{n.text}</span>
                <span className="muted">{n.at}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="card card--full actions">
        <button className="button button--primary" type="submit" disabled={!dirty}>Save changes</button>
        <button className="button button--secondary" type="button" onClick={onDiscard} disabled={!dirty}>Discard changes</button>
        <p role="status" className="notice stat--up">
          {justSaved && (<><CheckCircleIcon size={20} weight="duotone" aria-hidden="true" />Saved for this visit only.</>)}
        </p>
      </div>
    </form>
  </>
);
}

