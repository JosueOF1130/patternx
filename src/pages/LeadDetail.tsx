// import { useState, type FormEvent } from "react";
// import { Link, useParams } from "react-router-dom";
// import { ArrowLeft, CheckCircle, Info, NotePencil, Phone } from "@phosphor-icons/react";
// import { useLead } from "../hooks/useLeads";
// import { STATUS_LABEL, type Lead, type LeadStatus } from "../data/mockLeads";

// const STATUSES = Object.keys(STATUS_LABEL) as LeadStatus[];
// const LISTS = ["Mobile Detailers", "Auto Repair", "Tint Shops", "Car Washes", "Body Shops", "Snow Removal"];
// const same = (a: Lead, b: Lead) => JSON.stringify(a) === JSON.stringify(b);

// export default function LeadDetail() {
//   const { id } = useParams();
//   const lead = useLead(id);

//   if (!lead) {
//     return (
//       <>
//         <Link to="/leads" className="back"><ArrowLeft size={20} aria-hidden="true" />Leads</Link>
//         <div className="well muted">That lead doesn't exist. Go back to the list and pick another.</div>
//       </>
//     );
//   }
//   return <LeadForm initial={lead} />;
// }

// function LeadForm({ initial }: { initial: Lead }) {
//   const [saved, setSaved] = useState<Lead>(initial); // what "Save" last committed (local only)
//   const [draft, setDraft] = useState<Lead>(initial); // what the form currently shows
//   const [noteText, setNoteText] = useState("");
//   const [justSaved, setJustSaved] = useState(false);
//   const dirty = !same(saved, draft);

//   function update<K extends keyof Lead>(key: K, value: Lead[K]) {
//     setDraft((d) => ({ ...d, [key]: value }));
//     setJustSaved(false);
//   }

//   function onSave(e: FormEvent) {
//     e.preventDefault();
//     // TODO(firestore): updateDoc(doc(db, "leads", draft.id), { ...draft })
//     setSaved(draft);
//     setJustSaved(true);
//   }

//   function onDiscard() {
//     setDraft(saved);
//     setJustSaved(false);
//   }

//   function addNote() {
//     const text = noteText.trim();
//     if (!text) return;
//     update("notes", [{ text, at: "Just now" }, ...(draft.notes ?? [])]);
//     setNoteText("");
//   }

//   return (
//     <>
//       <Link to="/leads" className="back"><ArrowLeft size={20} aria-hidden="true" />Leads</Link>

//       <div className="detail-head">
//         <div className="detail-head__title">
//           <h1>{saved.name || "Untitled lead"}</h1>
//           <span className={`badge badge--${draft.status}`}>{STATUS_LABEL[draft.status]}</span>
//         </div>
//         <a className="button" href={`tel:${draft.phone.replace(/\D/g, "")}`} aria-label={`Call ${saved.name}`}>
//           <Phone size={18} weight="duotone" aria-hidden="true" />Call
//         </a>
//       </div>

//       <div className="well notice muted">
//         <Info size={20} aria-hidden="true" />
//         Demo mode: edits stay on this page and reset when you leave it.
//       </div>

//       <form className="surface detail-form" onSubmit={onSave}>
//         <section className="detail-section">
//           <h2>Status</h2>
//           <div className="segmented" role="group" aria-label="Lead status">
//             {STATUSES.map((s) => (
//               <button key={s} type="button" className="chip" aria-pressed={draft.status === s} onClick={() => update("status", s)}>
//                 {STATUS_LABEL[s]}
//               </button>
//             ))}
//           </div>
//         </section>

//         <section className="detail-section">
//           <h2>Details</h2>
//           <div className="form-grid">
//             <label className="form-field form-grid__full">
//               <span className="form-field__label">Business name</span>
//               <input className="input" value={draft.name} onChange={(e) => update("name", e.target.value)} />
//             </label>
//             <label className="form-field">
//               <span className="form-field__label">Contact name</span>
//               <input className="input" value={draft.contact ?? ""} onChange={(e) => update("contact", e.target.value)} />
//             </label>
//             <label className="form-field">
//               <span className="form-field__label">Phone</span>
//               <input className="input" type="tel" value={draft.phone} onChange={(e) => update("phone", e.target.value)} />
//             </label>
//             <label className="form-field form-grid__full">
//               <span className="form-field__label">Email</span>
//               <input className="input" type="email" value={draft.email ?? ""} onChange={(e) => update("email", e.target.value)} />
//             </label>
//             <label className="form-field">
//               <span className="form-field__label">City</span>
//               <input className="input" value={draft.city} onChange={(e) => update("city", e.target.value)} />
//             </label>
//             <label className="form-field">
//               <span className="form-field__label">State</span>
//               <input className="input" value={draft.state} maxLength={2} onChange={(e) => update("state", e.target.value.toUpperCase())} />
//             </label>
//             <label className="form-field">
//               <span className="form-field__label">List</span>
//               <select className="input" value={draft.list} onChange={(e) => update("list", e.target.value)}>
//                 {LISTS.map((l) => <option key={l}>{l}</option>)}
//               </select>
//             </label>
//             <label className="form-field">
//               <span className="form-field__label">Callback</span>
//               <input
//                 className="input"
//                 placeholder="Example: Tomorrow, 10:00 AM"
//                 value={draft.callback ?? ""}
//                 onChange={(e) => update("callback", e.target.value || undefined)}
//               />
//             </label>
//           </div>
//         </section>

//         <section className="detail-section">
//           <h2>Notes</h2>
//           <label className="form-field">
//             <span className="form-field__label">New note</span>
//             <textarea className="input" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
//           </label>
//           <div className="actions">
//             <button type="button" className="button" onClick={addNote} disabled={!noteText.trim()}>
//               <NotePencil size={18} weight="duotone" aria-hidden="true" />Add note
//             </button>
//           </div>
//           {(draft.notes ?? []).length === 0 ? (
//             <p className="well muted">No notes yet. Add one after your next call.</p>
//           ) : (
//             <ul className="well note-list">
//               {(draft.notes ?? []).map((n, i) => (
//                 <li key={i} className="note">
//                   <span>{n.text}</span>
//                   <span className="muted">{n.at}</span>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </section>

//         <div className="actions">
//           <button className="button" type="submit" disabled={!dirty}>Save changes</button>
//           <button className="button" type="button" onClick={onDiscard} disabled={!dirty}>Discard changes</button>
//           <p role="status" className="notice stat--up">
//             {justSaved && (<><CheckCircle size={20} weight="duotone" aria-hidden="true" />Saved for this visit only.</>)}
//           </p>
//         </div>
//       </form>
//     </>
//   );
// }


import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CheckCircle,
    Info,
    NotePencil,
    Phone,
    Buildings,
    MapPin,
    Clock,
} from "@phosphor-icons/react";
import { useLead } from "../hooks/useLeads";
import { STATUS_LABEL, type Lead, type LeadStatus } from "../data/mockLeads";

const STATUSES = Object.keys(STATUS_LABEL) as LeadStatus[];

const LISTS = [
    "Mobile Detailers",
    "Auto Repair",
    "Tint Shops",
    "Car Washes",
    "Body Shops",
    "Snow Removal",
];

const same = (a: Lead, b: Lead) => JSON.stringify(a) === JSON.stringify(b);

export default function LeadDetail() {
    const { id } = useParams();
    const lead = useLead(id);

    if (!lead) {
        return (
            <div className="detail-empty">
                <Link to="/leads" className="back">
                    <ArrowLeft size={20} aria-hidden="true" />
                    Leads
                </Link>

                <div className="well muted">
                    That lead doesn't exist. Go back to the list and pick another.
                </div>
            </div>
        );
    }

    return <LeadForm initial={lead} />;
}

function LeadForm({ initial }: { initial: Lead }) {
    const [saved, setSaved] = useState<Lead>(initial);
    const [draft, setDraft] = useState<Lead>(initial);
    const [noteText, setNoteText] = useState("");
    const [justSaved, setJustSaved] = useState(false);

    const dirty = !same(saved, draft);

    function update<K extends keyof Lead>(key: K, value: Lead[K]) {
        setDraft((d) => ({ ...d, [key]: value }));
        setJustSaved(false);
    }

    function onSave(e: FormEvent) {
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

        update("notes", [
            { text, at: "Just now" },
            ...(draft.notes ?? []),
        ]);

        setNoteText("");
    }

    return (
        <>
            <Link to="/leads" className="back">
                <ArrowLeft size={20} aria-hidden="true" />
                Back to leads
            </Link>

            <header className="detail-head">
                <div className="detail-head__title">
                    <span className="muted">Lead details</span>
                    <h1>{draft.name || "Untitled lead"}</h1>
                    <span className={`badge badge--${draft.status}`}>
                        {STATUS_LABEL[draft.status]}
                    </span>
                </div>

                <a
                    className="button"
                    href={`tel:${draft.phone.replace(/\D/g, "")}`}
                    aria-label={`Call ${saved.name}`}
                >
                    <Phone size={18} weight="duotone" aria-hidden="true" />
                    Call business
                </a>
            </header>

            <div className="detail-notice notice muted">
                <Info size={20} aria-hidden="true" />
                Demo mode: edits stay on this page and reset when you leave it.
            </div>

            <form className="detail-layout" onSubmit={onSave}>
                {/* Business overview */}
                <section className="card card--hero detail-business">
                    <div>
                        <span className="detail-card-label">Business overview</span>
                        <Buildings size={32} weight="duotone" aria-hidden="true" />

                        <h2>{draft.name || "Untitled lead"}</h2>
                        <p>{draft.list}</p>
                    </div>

                    <div className="detail-business__meta">
                        <span>
                            <MapPin size={18} aria-hidden="true" />
                            {draft.city}, {draft.state}
                        </span>

                        {draft.callback && (
                            <span>
                                <Clock size={18} aria-hidden="true" />
                                {draft.callback}
                            </span>
                        )}
                    </div>
                </section>

                {/* Status */}
                <section className="card detail-status">
                    <div>
                        <span className="detail-card-label">Lead status</span>
                        <h2>Current stage</h2>
                    </div>

                    <div className="detail-status__options">
                        {STATUSES.map((s) => (
                            <button
                                key={s}
                                type="button"
                                className="chip"
                                aria-pressed={draft.status === s}
                                onClick={() => update("status", s)}
                            >
                                {STATUS_LABEL[s]}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Business details */}
                <section className="card detail-section detail-information">
                    <div className="detail-section__head">
                        <div>
                            <span className="detail-card-label">Contact information</span>
                            <h2>Business details</h2>
                        </div>
                        <Buildings size={24} aria-hidden="true" />
                    </div>

                    <div className="form-grid">
                        <label className="form-field form-grid__full">
                            <span className="form-field__label">Business name</span>
                            <input
                                className="input"
                                value={draft.name}
                                onChange={(e) => update("name", e.target.value)}
                            />
                        </label>

                        <label className="form-field">
                            <span className="form-field__label">Contact name</span>
                            <input
                                className="input"
                                value={draft.contact ?? ""}
                                onChange={(e) => update("contact", e.target.value)}
                            />
                        </label>

                        <label className="form-field">
                            <span className="form-field__label">Phone</span>
                            <input
                                className="input"
                                type="tel"
                                value={draft.phone}
                                onChange={(e) => update("phone", e.target.value)}
                            />
                        </label>

                        <label className="form-field form-grid__full">
                            <span className="form-field__label">Email</span>
                            <input
                                className="input"
                                type="email"
                                value={draft.email ?? ""}
                                onChange={(e) => update("email", e.target.value)}
                            />
                        </label>

                        <label className="form-field">
                            <span className="form-field__label">City</span>
                            <input
                                className="input"
                                value={draft.city}
                                onChange={(e) => update("city", e.target.value)}
                            />
                        </label>

                        <label className="form-field">
                            <span className="form-field__label">State</span>
                            <input
                                className="input"
                                value={draft.state}
                                maxLength={2}
                                onChange={(e) => update("state", e.target.value.toUpperCase())}
                            />
                        </label>

                        <label className="form-field">
                            <span className="form-field__label">List</span>
                            <select
                                className="input"
                                value={draft.list}
                                onChange={(e) => update("list", e.target.value)}
                            >
                                {LISTS.map((list) => (
                                    <option key={list}>{list}</option>
                                ))}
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

                {/* Notes */}
                <section className="card detail-section detail-notes">
                    <div className="detail-section__head">
                        <div>
                            <span className="detail-card-label">Activity</span>
                            <h2>Notes</h2>
                        </div>
                        <NotePencil size={24} aria-hidden="true" />
                    </div>

                    <label className="form-field">
                        <span className="form-field__label">New note</span>
                        <textarea
                            className="input"
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                        />
                    </label>

                    <button
                        type="button"
                        className="button button--secondary"
                        onClick={addNote}
                        disabled={!noteText.trim()}
                    >
                        <NotePencil size={18} weight="duotone" aria-hidden="true" />
                        Add note
                    </button>

                    {(draft.notes ?? []).length === 0 ? (
                        <p className="well muted">No notes yet. Add one after your next call.</p>
                    ) : (
                        <ul className="well note-list">
                            {(draft.notes ?? []).map((note, index) => (
                                <li key={index} className="note">
                                    <span>{note.text}</span>
                                    <span className="muted">{note.at}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Form actions */}
                <section className="card detail-actions">
                    <div>
                        <span className="detail-card-label">Changes</span>
                        <h2>Save your updates</h2>
                        <p className="muted">
                            {dirty ? "You have unsaved changes." : "Everything is up to date."}
                        </p>
                    </div>

                    <div className="actions">
                        <button className="button button--secondary" type="submit" disabled={!dirty}>
                            Save changes
                        </button>

                        <button className="button" type="button" onClick={onDiscard} disabled={!dirty}>
                            Discard
                        </button>
                    </div>

                    <p role="status" className="notice stat--up">
                        {justSaved && (
                            <>
                                <CheckCircle size={20} weight="duotone" aria-hidden="true" />
                                Saved for this visit only.
                            </>
                        )}
                    </p>
                </section>
            </form>
        </>
    );
}
