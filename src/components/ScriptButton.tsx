import { useId, useRef } from "react";
import { BookOpenTextIcon, X } from "@phosphor-icons/react";
import { CALL_SCRIPT } from "../data/callScript";

// Splits "[your name]" style blanks out so they can be highlighted.
function Line({ text }: { text: string }) {
  return (
    <p>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith("[") ? <span key={i} className="script__blank">{part}</span> : part
      )}
    </p>
  );
}

export default function ScriptButton({ leadName }: { leadName?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" className="button" onClick={() => ref.current?.showModal()}>
        <BookOpenTextIcon size={18} weight="duotone" aria-hidden="true" />
        Call script
      </button>

      {/* Native dialog: Esc closes it and focus stays inside while it's open */}
      <dialog
        ref={ref}
        className="script"
        aria-labelledby={titleId}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        <div className="surface script__card">
          <div className="script__head">
            <div>
              <h2 id={titleId}>{leadName ? `Before you call ${leadName}` : "Call script"}</h2>
              <p className="muted">Follow these steps on every call.</p>
            </div>
            <button type="button" className="button button--icon" onClick={close} aria-label="Close script">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <ol className="script__steps" role="list">
            {CALL_SCRIPT.map((paragraphs, i) => (
              <li key={i} className="script__step">
                <span className="script__num" aria-hidden="true">{i + 1}</span>
                <div className="script__text">
                  {paragraphs.map((p, j) => <Line key={j} text={p} />)}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  );
}