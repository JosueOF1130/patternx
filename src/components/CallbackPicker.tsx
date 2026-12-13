import { useId, useMemo, useState } from 'react'
import TimeSelect from './TimeSelect'
import {
  buildSlots,
  combine,
  roundToSlot,
  toDateInputValue,
  toTimeValue,
} from '../utils/timeSlots'

type Props = {
  /** ISO string of the scheduled callback, or null */
  value: string | null
  /** Called with an ISO string once both day and time are set, or null when cleared/incomplete */
  onChange: (iso: string | null) => void
  label?: string
}

const SLOTS = buildSlots()

export default function CallbackPicker({ value, onChange, label = 'Callback' }: Props) {
  const timeLabelId = useId()

  const initial = useMemo(() => {
    if (!value) return { day: '', time: '' }
    const d = roundToSlot(new Date(value))
    const time = toTimeValue(d)
    return {
      day: toDateInputValue(d),
      time: SLOTS.some((s) => s.value === time) ? time : '',
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [day, setDay] = useState(initial.day)
  const [time, setTime] = useState(initial.time)

  const todayStr = toDateInputValue(new Date())
  const isPast = (d: string, t: string) => d === todayStr && combine(d, t) <= new Date()

  function update(nextDay: string, nextTime: string) {
    const safeTime = nextDay && nextTime && isPast(nextDay, nextTime) ? '' : nextTime
    setDay(nextDay)
    setTime(safeTime)
    onChange(nextDay && safeTime ? combine(nextDay, safeTime).toISOString() : null)
  }

  const hasAny = Boolean(day || time)
  const missingTime = Boolean(day && !time)
  const missingDay = Boolean(!day && time)

  return (
    <fieldset className="form-field form-grid__full">
      <legend className="form-field__label">{label}</legend>

      <div className="form-grid">
        <label className="form-field">
          <span className="form-field__label">Day</span>
          <input
            className="input"
            type="date"
            min={todayStr}
            value={day}
            onChange={(e) => update(e.target.value, time)}
          />
        </label>

        <div className="form-field">
          <span id={timeLabelId} className="form-field__label">Time</span>
          <TimeSelect
            value={time}
            onChange={(t) => update(day, t)}
            slots={SLOTS}
            isDisabled={(t) => Boolean(day) && isPast(day, t)}
            labelledBy={timeLabelId}
          />
        </div>
      </div>

      <div className="picker__foot">
        {missingTime && <p className="muted" role="status">Pick a time to save this callback.</p>}
        {missingDay && <p className="muted" role="status">Pick a day to save this callback.</p>}
        {hasAny && (
          <button type="button" className="button button--secondary" onClick={() => update('', '')}>
            Clear
          </button>
        )}
      </div>
    </fieldset>
  )
}