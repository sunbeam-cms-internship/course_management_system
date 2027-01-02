import Header from '../../components/header/header'

export default function About() {
  return (
    <div className="site">
      <div className="band"><Header />
      <main className="hero">
        <h1>About CourseFlow</h1>
        <p>A course management and staff workload tracking system. Coordinators plan the teaching, staff record it, and both can see progress.</p>
      </main></div>
      <div className="cards lift">
        <div><h3>Admins and coordinators</h3><p>Manage staff, courses and schedules, and review logs.</p></div>
        <div><h3>Teaching staff</h3><p>View assigned sessions and submit daily activity.</p></div>
      </div>
    </div>
  )
}
