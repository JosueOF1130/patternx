import { useEffect, useId, useRef, useState } from 'react'
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import type { Slot } from '../utils/timeSlots'

type Props = {
  value: string
  onChange: (value: string) => void
  slots: Slot[]
  isDisabled?: (value: string) => boolean
  labelledBy: string
  placeholder?: string
}

export default function TimeSelect({
  value,
  onChange,
  slots,
  isDisabled = () => false,
  labelledBy,
  placeholder = 'Select a time',
}: Props) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const uid = useId()
  const optionId = (i: number) => `${uid}-opt-${i}`
  const selected = slots.find((s) => s.value === value)

  // Next enabled index in a direction, or the same index if there is none
  function step(from: number, dir: 1 | -1) {
    for (let i = from + dir; i >= 0 && i < slots.length; i += dir) {
      if (!isDisabled(slots[i].value)) return i
    }
    return from
  }

  function go(index: number) {
    if (index >= 0 && index < slots.length) setActive(index)
  }

  function openMenu() {
    const current = slots.findIndex((s) => s.value === value && !isDisabled(s.value))
    setActive(current >= 0 ? current : step(-1, 1))
    setOpen(true)
  }

  function close(returnFocus: boolean) {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }

  function choose(index: number) {
    if (index < 0 || isDisabled(slots[index].value)) return
    onChange(slots[index].value)
    close(true)
  }

  // Move focus into the list when it opens
  useEffect(() => {
    if (open) listRef.current?.focus()
  }, [open])

  // Keep the active option visible while arrowing
  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
    }
  }, [open, active]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on outside click/tap
  useEffect(() => {
    if (!open) return
    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function onButtonKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) openMenu()
    }
  }

  function onListKeyDown(e: React.KeyboardEvent) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        go(step(active, 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        go(step(active, -1))
        break
      case 'Home':
        e.preventDefault()
        go(step(-1, 1))
        break
      case 'End':
        e.preventDefault()
        go(step(slots.length, -1))
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(active)
        break
      case 'Escape':
        e.preventDefault()
        close(true)
        break
      case 'Tab':
        close(false)
        break
    }
  }

  return (
    <div className="select" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className="input select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${labelledBy} ${uid}-value`}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={onButtonKeyDown}
      >
        <span id={`${uid}-value`} className={selected ? undefined : 'select__placeholder'}>
          {selected?.label ?? placeholder}
        </span>
        <CaretDownIcon size={18} aria-hidden="true" />
      </button>

      {open && (
        <ul
          ref={listRef}
          className="select__menu"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelledBy}
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          onKeyDown={onListKeyDown}
        >
          {slots.map((s, i) => {
            const disabled = isDisabled(s.value)
            const isSelected = s.value === value
            return (
              <li
                key={s.value}
                id={optionId(i)}
                role="option"
                aria-selected={isSelected}
                aria-disabled={disabled || undefined}
                className={`select__option${i === active ? ' is-active' : ''}`}
                onClick={() => choose(i)}
                onMouseMove={() => !disabled && i !== active && setActive(i)}
              >
                <span>{s.label}</span>
                {isSelected && <CheckIcon size={16} weight="bold" aria-hidden="true" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}