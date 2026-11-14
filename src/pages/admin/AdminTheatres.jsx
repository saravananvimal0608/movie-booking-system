import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const statusBadge = (status) => {
  const map = { ACTIVE: 'badge-green', INACTIVE: 'badge-gray', PENDING: 'badge-yellow' }
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>
}

const AdminTheatres = () => {
  const navigate = useNavigate()
  const [theatres, setTheatres] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/theatre/getalltheatre')
      .then(({ data }) => setTheatres(data.data || []))
      .catch(() => toast.error('Failed to load theatres'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = theatres.filter(t =>
    t.theatreName?.toLowerCase().includes(search.toLowerCase()) ||
    t.address?.city?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="loading">Loading theatres...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>All Theatres</h1>
          <p>{theatres.length} theatres registered on the platform</p>
        </div>
      </div>

      <div className="search-bar">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search by name or city..."
          className="search-input"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎭</div>
          <h3>No theatres found</h3>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Theatre</th>
                <th>City</th>
                <th>State</th>
                <th>Facilities</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(theatre => (
                <tr key={theatre._id}>
                  <td>
                    <div className="table-theatre-name">
                      {theatre.images?.[0] && <img src={theatre.images[0]} alt="" className="table-thumb" />}
                      <span>{theatre.theatreName}</span>
                    </div>
                  </td>
                  <td>{theatre.address?.city || '—'}</td>
                  <td>{theatre.address?.state || '—'}</td>
                  <td>
                    <div className="facilities">
                      {theatre.facilities?.slice(0, 3).map(f => <span key={f} className="facility-tag">{f}</span>)}
                      {theatre.facilities?.length > 3 && <span className="facility-tag">+{theatre.facilities.length - 3}</span>}
                    </div>
                  </td>
                  <td>{statusBadge(theatre.status)}</td>
                  <td>
                    <button
                      onClick={() => navigate(`/admin/theatres/${theatre._id}/screens`)}
                      className="btn-secondary btn-sm"
                    >
                      View Screens
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminTheatres
