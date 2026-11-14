import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Home = () => {
  const { user } = useAuth()

  return (
    <div className="home-container">
      <div className="hero">
        <h1>🎬 CineBook</h1>
        <p>Your ultimate movie booking platform</p>
        {!user ? (
          <div className="hero-actions">
            <Link to="/register" className="btn-primary btn-lg">Get Started</Link>
            <Link to="/login" className="btn-outline btn-lg">Login</Link>
          </div>
        ) : (
          <div className="hero-actions">
            {user.role === 'TheatreOwner' && (
              <Link to="/owner/theatres" className="btn-primary btn-lg">Manage Theatres</Link>
            )}
            {user.role === 'SUPER_ADMIN' && (
              <Link to="/admin/theatres" className="btn-primary btn-lg">Admin Dashboard</Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Home
