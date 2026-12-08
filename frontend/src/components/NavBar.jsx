import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './NavBar.css'

function NavBar() {
  const { token, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="site-header">
      <Link className="brand" to={token ? '/my-parcels' : '/'}>
        <span className="brand-mark" aria-hidden="true">S</span>
        SwiftParcel
      </Link>

      <nav className="site-nav" aria-label="Main navigation">
        {token ? (
          <>
            <Link to="/book">Book a parcel</Link>
            <Link to="/my-parcels">My parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent panel</Link>}
            <button className="nav-logout" type="button" onClick={handleLogout}>
              Sign out
            </button>
          </>
        ) : (
          <Link to="/">Sign in</Link>
        )}
      </nav>
    </header>
  )
}

export default NavBar
