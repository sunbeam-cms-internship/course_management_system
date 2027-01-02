import FeatureIcon from '../../components/icon'
import Header from '../../components/header/header'

const items = [
  ['staff', 'Staff management', 'Admins add, update and deactivate staff accounts.'],
  ['courses', 'Courses and modules', 'Build each course from its modules.'],
  ['schedule', 'Scheduling', 'Assign staff to daily and weekly sessions.'],
  ['logs', 'Teaching logs', 'Staff submit logs and admins approve or reject them.'],
]

export default function Features() {
  return (
    <div className="site">
      <div className="band"><Header />
      <main className="hero"><h1>What CourseFlow does</h1></main></div>
      <div className="cards lift">
        {items.map(([icon, title, text]) => <div key={title}><span><FeatureIcon name={icon} /></span><h3>{title}</h3><p>{text}</p></div>)}
      </div>
    </div>
  )
}
