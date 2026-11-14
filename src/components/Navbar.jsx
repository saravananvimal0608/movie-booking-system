import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">🎬 CineBook</Link>
      </div>
      <div className="navbar-links">
        {user?.role === 'TheatreOwner' && (
          <Link to="/owner/theatres">My Theatres</Link>
        )}
        {user?.role === 'SUPER_ADMIN' && (
          <Link to="/admin/theatres">All Theatres</Link>
        )}
        {user ? (
          <div className="navbar-user">
            <span>{user.firstName} ({user.role})</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </div>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
