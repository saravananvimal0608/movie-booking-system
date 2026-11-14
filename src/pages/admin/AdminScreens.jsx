import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const AdminScreens = () => {
  const { theatreId } = useParams()
  const navigate = useNavigate()
  const [screens, setScreens] = useState([])
  const [theatre, setTheatre] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get(`/screen/getScreensByTheatreIdForAdmin/${theatreId}`),
      api.get(`/theatre/getSingleTheatreadmin/${theatreId}`)
    ]).then(([screensRes, theatreRes]) => {
      setScreens(screensRes.data.data || [])
      setTheatre(theatreRes.data.data)
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false))
  }, [theatreId])

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Screens — {theatre?.theatreName}</h1>
          <p>{theatre?.address?.city}, {theatre?.address?.state}</p>
        </div>
        <button onClick={() => navigate('/admin/theatres')} className="btn-outline">← Back</button>
      </div>

      {screens.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎬</div>
          <h3>No screens configured</h3>
        </div>
      ) : (
        <div className="screens-grid">
          {screens.map(screen => (
            <div key={screen._id} className="screen-card">
              <div className="screen-card-header">
                <h3>{screen.screenName}</h3>
                <span className={`badge ${screen.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}`}>{screen.status}</span>
              </div>
              <div className="screen-stats">
                <div className="stat"><span className="stat-label">Type</span><span className="stat-value">{screen.screenType}</span></div>
                <div className="stat"><span className="stat-label">Seats</span><span className="stat-value">{screen.totalSeats}</span></div>
                <div className="stat"><span className="stat-label">Rows</span><span className="stat-value">{screen.totalRows}</span></div>
                <div className="stat"><span className="stat-label">Cols</span><span className="stat-value">{screen.totalColumns}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminScreens
