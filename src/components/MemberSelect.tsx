import { useEffect, useRef, useState } from "react";
import { CaretDownIcon, CheckIcon, UsersIcon } from "@phosphor-icons/react";

export type MemberOption = { id: string; name: string };

type Props = {
  value: string | null;          // selected member id, or null for "all"
  onChange: (id: string | null) => void;
  options: MemberOption[];
};

export default function MemberSelect({ value, onChange, options }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === value);

  // close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const pick = (id: string | null) => {
    onChange(id);
    setOpen(false);
  };

  return (
    <div className="member-select" ref={rootRef}>
      <button
        type="button"
        className="card card--search member-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <UsersIcon size={20} aria-hidden="true" />
        <span className="member-select__value">
          {selected ? selected.name : "All members"}
        </span>
        <CaretDownIcon
          size={16}
          weight="bold"
          aria-hidden="true"
          className={open ? "member-select__caret member-select__caret--open" : "member-select__caret"}
        />
      </button>

      {open && (
        <ul className="member-select__menu" role="listbox" aria-label="View leads by team member">
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === null}
              className={value === null ? "member-select__option member-select__option--active" : "member-select__option"}
              onClick={() => pick(null)}
            >
              <span>All members</span>
              {value === null && <CheckIcon size={16} weight="bold" aria-hidden="true" />}
            </button>
          </li>
          {options.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                role="option"
                aria-selected={o.id === value}
                className={o.id === value ? "member-select__option member-select__option--active" : "member-select__option"}
                onClick={() => pick(o.id)}
              >
                <span>{o.name}</span>
                {o.id === value && <CheckIcon size={16} weight="bold" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}