export type Slot = { value: string; label: string } // value "14:30", label "2:30 PM"

const pad = (n: number) => String(n).padStart(2, '0')

// Calling hours: 8:00 AM to 7:30 PM, every 30 minutes. Change the defaults to fit your cousin's team.
export function buildSlots(startHour = 8, endHour = 20, stepMin = 30): Slot[] {
  const slots: Slot[] = []
  for (let m = startHour * 60; m < endHour * 60; m += stepMin) {
    const h = Math.floor(m / 60)
    const min = m % 60
    const h12 = h % 12 === 0 ? 12 : h % 12
    const suffix = h >= 12 ? 'PM' : 'AM'
    slots.push({ value: `${pad(h)}:${pad(min)}`, label: `${h12}:${pad(min)} ${suffix}` })
  }
  return slots
}

// Local YYYY-MM-DD (toISOString would give the UTC date and can be off by a day)
export function toDateInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function toTimeValue(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// "2026-12-14" + "10:30" -> Date in local time
export function combine(day: string, time: string): Date {
  return new Date(`${day}T${time}`)
}

// Snap any Date to the nearest 30-minute mark
export function roundToSlot(d: Date, stepMin = 30): Date {
  const ms = stepMin * 60 * 1000
  return new Date(Math.round(d.getTime() / ms) * ms)
}