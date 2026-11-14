import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const SCREEN_TYPES = ['2D', '3D', 'IMAX', '4DX', 'DOLBY']

const Screens = () => {
  const { theatreId } = useParams()
  const navigate = useNavigate()
  const [screens, setScreens] = useState([])
  const [theatre, setTheatre] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editScreen, setEditScreen] = useState(null)
  const [form, setForm] = useState({ screenName: '', screenType: '2D', totalSeats: '', totalRows: '', totalColumns: '' })

  const fetchData = async () => {
    try {
      const [screensRes, theatreRes] = await Promise.all([
        api.get(`/screen/getScreensByTheatreId/${theatreId}`),
        api.get(`/theatre/getSingleTheatre/${theatreId}`)
      ])
      setScreens(screensRes.data.data || [])
      setTheatre(theatreRes.data.data)
    } catch {
      toast.error('Failed to load screens')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [theatreId])

  const openAdd = () => {
    setEditScreen(null)
    setForm({ screenName: '', screenType: '2D', totalSeats: '', totalRows: '', totalColumns: '' })
    setShowForm(true)
  }

  const openEdit = (screen) => {
    setEditScreen(screen)
    setForm({
      screenName: screen.screenName,
      screenType: screen.screenType,
      totalSeats: screen.totalSeats,
      totalRows: screen.totalRows,
      totalColumns: screen.totalColumns,
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editScreen) {
        await api.put(`/screen/update/${editScreen._id}`, form)
        toast.success('Screen updated!')
      } else {
        await api.post('/screen/addscreen', { ...form, theatreId })
        toast.success('Screen added!')
      }
      setShowForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this screen?')) return
    try {
      await api.delete(`/screen/delete/${id}`)
      toast.success('Screen deleted')
      setScreens(prev => prev.filter(s => s._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  if (loading) return <div className="loading">Loading screens...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Screens — {theatre?.theatreName}</h1>
          <p>{screens.length} screen{screens.length !== 1 ? 's' : ''} configured</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate('/owner/theatres')} className="btn-outline">← Back</button>
          <button onClick={openAdd} className="btn-primary">+ Add Screen</button>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editScreen ? 'Edit Screen' : 'Add Screen'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Screen Name *</label>
                <input value={form.screenName} onChange={e => setForm({ ...form, screenName: e.target.value })} placeholder="Screen 1" required />
              </div>
              <div className="form-group">
                <label>Screen Type</label>
                <select value={form.screenType} onChange={e => setForm({ ...form, screenType: e.target.value })}>
                  {SCREEN_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Total Seats *</label>
                  <input type="number" value={form.totalSeats} onChange={e => setForm({ ...form, totalSeats: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Rows *</label>
                  <input type="number" value={form.totalRows} onChange={e => setForm({ ...form, totalRows: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Columns *</label>
                  <input type="number" value={form.totalColumns} onChange={e => setForm({ ...form, totalColumns: e.target.value })} required />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">{editScreen ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {screens.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎬</div>
          <h3>No screens yet</h3>
          <p>Add screens to configure seating</p>
          <button onClick={openAdd} className="btn-primary">Add Screen</button>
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
              <div className="card-actions">
                <button onClick={() => navigate(`/owner/screens/${screen._id}/seats`)} className="btn-secondary">💺 Seats</button>
                <button onClick={() => openEdit(screen)} className="btn-outline">✏️ Edit</button>
                <button onClick={() => handleDelete(screen._id)} className="btn-danger">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Screens
