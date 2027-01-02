import { Link } from 'react-router-dom'
import FeatureIcon from '../../components/icon'
import Header from '../../components/header/header'

const week = [
  ['Mon', 'Java', 'React'], ['Tue', 'React', 'Lab'], ['Wed', 'MySQL', 'Node.js'], ['Thu', 'Node.js', 'Java'], ['Fri', 'Lab', 'Review'],
]

export default function Home() {
  return (
    <div className="site">
      <div className="band">
        <Header />
        <main className="split">
          <div>
            <h1>Manage smarter. Teach better.</h1>
            <p>Courses, schedules and staff workload in one place, so everyone knows who is teaching what, and when.</p>
            <Link className="btn" to="/login">Sign in</Link>
          </div>
          <div className="board" role="img" aria-label="Sample weekly timetable">
            <small>Sample week</small>
            {week.map(([day, ...classes]) => (
              <div key={day}><b>{day}</b>{classes.map((c) => <i key={c}>{c}</i>)}</div>
            ))}
          </div>
        </main>
      </div>
      <div className="cards lift">
        <div><span><FeatureIcon name="courses" /></span><h3>Courses</h3><p>Organise courses into clear modules.</p></div>
        <div><span><FeatureIcon name="schedule" /></span><h3>Schedules</h3><p>Plan daily and weekly teaching slots.</p></div>
        <div><span><FeatureIcon name="logs" /></span><h3>Teaching logs</h3><p>Record and review completed work.</p></div>
      </div>
      <section className="steps">
        <h2>From plan to approval</h2>
        <ol>
          <li><b>Plan</b>Admins create courses and modules.</li>
          <li><b>Schedule</b>Staff are assigned to sessions.</li>
          <li><b>Record</b>Staff submit what they taught.</li>
          <li><b>Review</b>Admins approve or reject each log.</li>
        </ol>
      </section>
    </div>
  )
}
