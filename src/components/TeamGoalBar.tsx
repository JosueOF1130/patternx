import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts'

type Props = { closed: number; target: number }

export default function TeamGoalBar({ closed, target }: Props) {
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <div
      role="progressbar"
      aria-label="Team goal this week"
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={closed}
    >
      <ResponsiveContainer width="100%" height={32}>
        <BarChart
          data={[{ name: 'team', closed }]}
          layout="vertical"
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        >
          <XAxis type="number" domain={[0, target]} hide />
          <YAxis type="category" dataKey="name" hide />
          <Bar
            dataKey="closed"
            className="goal-bar"
            barSize={12}
            radius={9999}
            background={{ className: 'goal-bar__track', radius: 9999 }}
            isAnimationActive={!reduceMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}