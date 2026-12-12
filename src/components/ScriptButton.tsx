import { useRef, useState } from 'react'
import { ScrollIcon, XIcon } from '@phosphor-icons/react'
import { steps, objections, type Segment, type Blank } from '../data/callScript'

type Props = { repName?: string; businessName?: string }

const BLANK_LABEL: Record<Blank, string> = {
  name: 'Name',
  business: 'business name',
  time: 'day/time',
  askName: 'ask for name',
}

function Segments({ parts, values }: { parts: Segment[]; values: Partial<Record<Blank, string>> }) {
  return (
    <>
      {parts.map((p, i) =>
        typeof p === 'string' ? (
          <span key={i}>{p}</span>
        ) : (
          <span key={i} className="script__blank">
            {values[p.blank] ?? `[${BLANK_LABEL[p.blank]}]`}
          </span>
        ),
      )}
    </>
  )
}

export default function ScriptButton({ repName, businessName }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [objectionId, setObjectionId] = useState<string | null>(null)
  const values = { name: repName, business: businessName }
  const selected = objections.find((o) => o.id === objectionId)

  return (
    <>
      <button type="button" className="button button--secondary" onClick={() => dialogRef.current?.showModal()}>
        <ScrollIcon size={20} aria-hidden="true" />
        Script
      </button>

      <dialog
        ref={dialogRef}
        className="script"
        aria-labelledby="script-title"
        onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
      >
        <div className="card script__card">
          <div className="script__head">
            <div>
              <h2 id="script-title">Call script</h2>
              <p>PatternX · free mockup offer</p>
            </div>
            <button
              type="button"
              className="button button--secondary button--icon"
              aria-label="Close script"
              onClick={() => dialogRef.current?.close()}
            >
              <XIcon size={20} aria-hidden="true" />
            </button>
          </div>

          <ol className="script__steps">
            {steps.map((step, i) => (
              <li key={step.id} className="script__step">
                <span className="script__num">{i + 1}</span>
                <div className="script__text">
                  <span className="script__label">{step.label}</span>
                  {step.lines.map((line, j) => (
                    <p key={j}><Segments parts={line} values={values} /></p>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          <section className="script__section" aria-labelledby="objections-title">
            <h3 id="objections-title">If they object</h3>
            <div className="segmented">
              {objections.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className="chip"
                  aria-pressed={o.id === objectionId}
                  onClick={() => setObjectionId(o.id === objectionId ? null : o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {selected && (
              <div className="well script__reply" aria-live="polite">
                <span className="script__label">Say this</span>
                <p><Segments parts={selected.reply} values={values} /></p>
              </div>
            )}
          </section>
        </div>
      </dialog>
    </>
  )
}