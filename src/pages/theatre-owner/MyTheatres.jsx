import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

const statusBadge = (status) => {
  const map = { ACTIVE: 'badge-green', INACTIVE: 'badge-gray', PENDING: 'badge-yellow' }
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>
}

const MyTheatres = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [theatres, setTheatres] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchTheatres = async () => {
    try {
      // Theatre owner fetches their own theatre by ID — we use getalltheatre via admin
      // Since backend doesn't have a "my theatres" endpoint, we fetch all and filter by userId
      // Using getSingleTheatre won't work without ID, so we store theatreId after creation
      const stored = JSON.parse(localStorage.getItem('myTheatreIds') || '[]')
      const results = await Promise.all(
        stored.map(id => api.get(`/theatre/getSingleTheatre/${id}`).then(r => r.data.data).catch(() => null))
      )
      setTheatres(results.filter(Boolean))
    } catch {
      toast.error('Failed to load theatres')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTheatres() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this theatre?')) return
    try {
      await api.delete(`/theatre/delete/${id}`)
      toast.success('Theatre deleted')
      const stored = JSON.parse(localStorage.getItem('myTheatreIds') || '[]')
      localStorage.setItem('myTheatreIds', JSON.stringify(stored.filter(i => i !== id)))
      setTheatres(prev => prev.filter(t => t._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  if (loading) return <div className="loading">Loading theatres...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Theatres</h1>
          <p>Welcome, {user?.firstName}! Manage your theatres below.</p>
        </div>
        <Link to="/owner/theatres/add" className="btn-primary">+ Add Theatre</Link>
      </div>

      {theatres.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎭</div>
          <h3>No theatres yet</h3>
          <p>Add your first theatre to get started</p>
          <Link to="/owner/theatres/add" className="btn-primary">Add Theatre</Link>
        </div>
      ) : (
        <div className="card-grid">
          {theatres.map(theatre => (
            <div key={theatre._id} className="theatre-card">
              {theatre.images?.[0] && (
                <img src={theatre.images[0]} alt={theatre.theatreName} className="theatre-card-img" />
              )}
              <div className="theatre-card-body">
                <div className="theatre-card-header">
                  <h3>{theatre.theatreName}</h3>
                  {statusBadge(theatre.status)}
                </div>
                <p className="theatre-address">
                  📍 {theatre.address?.city}, {theatre.address?.state}
                </p>
                <p className="theatre-desc">{theatre.description}</p>
                {theatre.facilities?.length > 0 && (
                  <div className="facilities">
                    {theatre.facilities.map(f => <span key={f} className="facility-tag">{f}</span>)}
                  </div>
                )}
                <div className="card-actions">
                  <button onClick={() => navigate(`/owner/theatres/${theatre._id}/screens`)} className="btn-secondary">
                    🎬 Screens
                  </button>
                  <button onClick={() => navigate(`/owner/theatres/edit/${theatre._id}`)} className="btn-outline">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(theatre._id)} className="btn-danger">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyTheatres
