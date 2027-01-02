import { Link, NavLink } from 'react-router-dom'
import '../../site.css'

export default function Header() {
  return (
    <header className="site-nav">
      <Link to="/" className="brand"><img className="logo" src="/favicon.svg" alt="" />CourseFlow</Link>
      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/features">Features</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <Link className="btn" to="/login">Sign in</Link>
    </header>
  )
}
