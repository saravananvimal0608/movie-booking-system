import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const SEAT_TYPES = ['NORMAL', 'BALCONY', 'PREMIUM', 'RECLINER']
const TYPE_COLORS = { NORMAL: '#6b7280', BALCONY: '#3b82f6', PREMIUM: '#f59e0b', RECLINER: '#8b5cf6' }

const Seats = () => {
  const { screenId } = useParams()
  const navigate = useNavigate()
  const [seats, setSeats] = useState([])
  const [screen, setScreen] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [rows, setRows] = useState([{ rowName: 'A', seatCount: 10, seatType: 'NORMAL', price: 150 }])

  const fetchData = async () => {
    try {
      const [seatsRes, screenRes] = await Promise.all([
        api.get(`/seat/screen/${screenId}`),
        api.get(`/screen/getScreensByTheatreId/placeholder`).catch(() => ({ data: { data: [] } }))
      ])
      setSeats(seatsRes.data.data || [])
    } catch {
      toast.error('Failed to load seats')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [screenId])

  const addRow = () => setRows([...rows, { rowName: '', seatCount: 10, seatType: 'NORMAL', price: 150 }])
  const removeRow = (i) => setRows(rows.filter((_, idx) => idx !== i))
  const updateRow = (i, field, value) => setRows(rows.map((r, idx) => idx === i ? { ...r, [field]: value } : r))

  const handleCreateSeats = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        screenId,
        rows: rows.map(r => ({ ...r, seatCount: parseInt(r.seatCount), price: parseFloat(r.price) }))
      }
      await api.post('/seat/create', payload)
      toast.success('Seats created!')
      setShowCreateForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create seats')
    }
  }

  const handleDeleteAll = async () => {
    if (!confirm('Delete ALL seats for this screen?')) return
    try {
      await api.delete(`/seat/deleteAll/${screenId}`)
      toast.success('All seats deleted')
      setSeats([])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  const handleDeleteSeat = async (id) => {
    try {
      await api.delete(`/seat/delete/${id}`)
      setSeats(prev => prev.filter(s => s._id !== id))
      toast.success('Seat deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  // Group seats by row
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.rowName]) acc[seat.rowName] = []
    acc[seat.rowName].push(seat)
    return acc
  }, {})

  if (loading) return <div className="loading">Loading seats...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Seat Layout</h1>
          <p>{seats.length} seats configured for this screen</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate(-1)} className="btn-outline">← Back</button>
          {seats.length > 0 && (
            <button onClick={handleDeleteAll} className="btn-danger">🗑️ Clear All</button>
          )}
          {seats.length === 0 && (
            <button onClick={() => setShowCreateForm(true)} className="btn-primary">+ Create Seats</button>
          )}
        </div>
      </div>

      {showCreateForm && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <h3>Configure Seat Layout</h3>
            <form onSubmit={handleCreateSeats}>
              <div className="rows-config">
                {rows.map((row, i) => (
                  <div key={i} className="row-config-item">
                    <div className="form-group">
                      <label>Row</label>
                      <input value={row.rowName} onChange={e => updateRow(i, 'rowName', e.target.value)} placeholder="A" maxLength={2} required />
                    </div>
                    <div className="form-group">
                      <label>Seats</label>
                      <input type="number" value={row.seatCount} onChange={e => updateRow(i, 'seatCount', e.target.value)} min={1} required />
                    </div>
                    <div className="form-group">
                      <label>Type</label>
                      <select value={row.seatType} onChange={e => updateRow(i, 'seatType', e.target.value)}>
                        {SEAT_TYPES.map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Price (₹)</label>
                      <input type="number" value={row.price} onChange={e => updateRow(i, 'price', e.target.value)} min={0} required />
                    </div>
                    {rows.length > 1 && (
                      <button type="button" onClick={() => removeRow(i)} className="btn-danger btn-sm">✕</button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={addRow} className="btn-outline btn-sm">+ Add Row</button>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreateForm(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">Create Seats</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {seats.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💺</div>
          <h3>No seats configured</h3>
          <p>Create the seat layout for this screen</p>
          <button onClick={() => setShowCreateForm(true)} className="btn-primary">Create Seats</button>
        </div>
      ) : (
        <>
          <div className="legend">
            {SEAT_TYPES.map(t => (
              <span key={t} className="legend-item">
                <span className="legend-dot" style={{ background: TYPE_COLORS[t] }}></span>{t}
              </span>
            ))}
          </div>
          <div className="screen-visual">
            <div className="screen-label">🎬 SCREEN</div>
            <div className="seat-layout">
              {Object.entries(seatsByRow).sort().map(([rowName, rowSeats]) => (
                <div key={rowName} className="seat-row">
                  <span className="row-label">{rowName}</span>
                  <div className="seats">
                    {rowSeats.sort((a, b) => a.seatNumber - b.seatNumber).map(seat => (
                      <div
                        key={seat._id}
                        className={`seat ${!seat.isActive ? 'seat-inactive' : ''}`}
                        style={{ background: TYPE_COLORS[seat.seatType] }}
                        title={`${seat.seatLabel} — ${seat.seatType} — ₹${seat.price}`}
                      >
                        {seat.seatNumber}
                      </div>
                    ))}
                  </div>
                  <span className="row-info">₹{rowSeats[0]?.price} · {rowSeats[0]?.seatType}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Seats
