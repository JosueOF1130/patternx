import { CheckIcon, TrophyIcon } from '@phosphor-icons/react'
import { REMINDERS } from '../data/mockGoals'
import { useGoals } from '../hooks/useGoals'
import TeamGoalBar from '../components/TeamGoalBar'
import UpcomingCalls from '../components/UpComingCalls'

// Swap for however you get the signed-in user (same source as CURRENT_USER_ID)
function useFirstName() {
  return 'Mr Boombastic'
}

export default function Home() {
  const { team, personal } = useGoals()
  const firstName = useFirstName()
  const teamDone = team.closed >= team.target
  const personalDone = personal.closed >= personal.target

  return (
    <>
    <ul className="grid grid--home">
      <li className="card card--hero">
        <div>
          <p className="greeting">Welcome back</p>
          <h1>{firstName}</h1>
        </div>

        <div className="reminders-block">
          <h2 className="reminders__title">Call reminders</h2>
          <ul className="reminders">
            {REMINDERS.map((text) => (
              <li key={text}>
                <CheckIcon size={20} weight="bold" aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </li>

      <li className="card card--static">
        <p className="goal__label">Team goal this week</p>
        <p className="goal__value">
          {team.closed} <small>of {team.target} closed deals</small>
        </p>
        <TeamGoalBar closed={team.closed} target={team.target} />
        {teamDone && <p className="stat--up">Goal reached</p>}
      </li>

      <li className="card card--static">
        <p className="goal__label">Your goal this week</p>
        <div className="goal-icons" aria-hidden="true">
          {Array.from({ length: personal.target }, (_, i) => {
            const done = i < personal.closed
            return (
              <TrophyIcon
                key={i}
                size={40}
                weight={done ? 'fill' : 'regular'}
                className={done ? 'is-done' : undefined}
              />
            )
          })}
        </div>
        <p className="goal__value">
          {personal.closed} <small>of {personal.target} closed</small>
        </p>
        {personalDone && <p className="stat--up">Goal reached</p>}
      </li>
    </ul>
      <UpcomingCalls />
    </>
  )
}