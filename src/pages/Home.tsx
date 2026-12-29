import { CheckIcon, TrophyIcon } from '@phosphor-icons/react'
import { REMINDERS } from '../data/reminders'
import { useGoals } from '../hooks/useGoals'
import TeamGoalBar from '../components/TeamGoalBar'
import UpcomingCalls from '../components/UpcomingCalls'
import { useAuth } from '../auth/AuthContext'


function useFirstName() {
  return useAuth().profile!.name.split(' ')[0]
}

export default function Home() {
  const { team, personal } = useGoals()
  const firstName = useFirstName()
  const teamDone = team.closed >= team.target
  const personalDone = personal.closed >= personal.target

  return (
    <div className="page">
      <header className="page-title">
        <p>Welcome back</p>
        <h1>{firstName}</h1>
      </header>

      <section className="panel">
        <h2>Call reminders</h2>
        <ul className="rows">
          {REMINDERS.map((text) => (
            <li key={text} className="row row--start">
              <CheckIcon size={20} weight="bold" aria-hidden="true" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <p className="small">Team goal this week</p>
        <p className="goal-value">{team.closed} <small>of {team.target} closed deals</small></p>
        <TeamGoalBar closed={team.closed} target={team.target} />
        {teamDone && <p className="stat--up">Goal reached</p>}
      </section>

      <section className="panel">
        <p className="small">Your goal this week</p>
        <div className="goal-icons" aria-hidden="true">
          {Array.from({ length: personal.target }, (_, i) => {
            const done = i < personal.closed
            return <TrophyIcon key={i} size={40} weight={done ? 'fill' : 'regular'} className={done ? 'is-done' : undefined} />
          })}
        </div>
        <p className="goal-value">{personal.closed} <small>of {personal.target} closed</small></p>
        {personalDone && <p className="stat--up">Goal reached</p>}
      </section>

      <UpcomingCalls />
    </div>
  )
}