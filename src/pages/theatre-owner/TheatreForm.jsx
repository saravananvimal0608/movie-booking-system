import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const FACILITIES = ['Parking', 'Food Court', 'AC', 'Wheelchair Access', 'IMAX', '4DX', 'Dolby Atmos', 'Online Booking']

const TheatreForm = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    theatreName: '', description: '',
    street: '', area: '', city: '', state: '', pincode: '', country: 'India',
    latitude: '', longitude: '',
    facilities: [],
  })
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isEdit) {
      api.get(`/theatre/getSingleTheatre/${id}`).then(({ data }) => {
        const t = data.data
        setForm({
          theatreName: t.theatreName || '',
          description: t.description || '',
          street: t.address?.street || '',
          area: t.address?.area || '',
          city: t.address?.city || '',
          state: t.address?.state || '',
          pincode: t.address?.pincode || '',
          country: t.address?.country || 'India',
          latitude: t.location?.latitude || '',
          longitude: t.location?.longitude || '',
          facilities: t.facilities || [],
        })
      }).catch(() => toast.error('Failed to load theatre'))
    }
  }, [id, isEdit])

  const toggleFacility = (f) => {
    setForm(prev => ({
      ...prev,
      facilities: prev.facilities.includes(f)
        ? prev.facilities.filter(x => x !== f)
        : [...prev.facilities, f]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('theatreName', form.theatreName)
      formData.append('description', form.description)
      formData.append('address', JSON.stringify({
        street: form.street, area: form.area, city: form.city,
        state: form.state, pincode: form.pincode, country: form.country
      }))
      formData.append('location', JSON.stringify({
        latitude: parseFloat(form.latitude) || 0,
        longitude: parseFloat(form.longitude) || 0
      }))
      formData.append('facilities', JSON.stringify(form.facilities))
      images.forEach(img => formData.append('images', img))

      if (isEdit) {
        await api.put(`/theatre/update/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Theatre updated!')
      } else {
        const { data } = await api.post('/theatre/add', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        const stored = JSON.parse(localStorage.getItem('myTheatreIds') || '[]')
        localStorage.setItem('myTheatreIds', JSON.stringify([...stored, data.data._id]))
        toast.success('Theatre added!')
      }
      navigate('/owner/theatres')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Theatre' : 'Add New Theatre'}</h1>
          <p>{isEdit ? 'Update your theatre details' : 'Fill in the details to list your theatre'}</p>
        </div>
        <button onClick={() => navigate('/owner/theatres')} className="btn-outline">← Back</button>
      </div>

      <form onSubmit={handleSubmit} className="form-card">
        <section className="form-section">
          <h3>Basic Information</h3>
          <div className="form-group">
            <label>Theatre Name *</label>
            <input value={form.theatreName} onChange={e => setForm({ ...form, theatreName: e.target.value })} placeholder="e.g. PVR Cinemas" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Describe your theatre..." />
          </div>
        </section>

        <section className="form-section">
          <h3>Address</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Street</label>
              <input value={form.street} onChange={e => setForm({ ...form, street: e.target.value })} placeholder="123 Main St" />
            </div>
            <div className="form-group">
              <label>Area</label>
              <input value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} placeholder="Downtown" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>City *</label>
              <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Mumbai" required />
            </div>
            <div className="form-group">
              <label>State</label>
              <input value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} placeholder="Maharashtra" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Pincode</label>
              <input value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value })} placeholder="400001" />
            </div>
            <div className="form-group">
              <label>Country</label>
              <input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h3>Location Coordinates</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Latitude</label>
              <input type="number" step="any" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} placeholder="19.0760" />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input type="number" step="any" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} placeholder="72.8777" />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h3>Facilities</h3>
          <div className="facilities-grid">
            {FACILITIES.map(f => (
              <label key={f} className={`facility-checkbox ${form.facilities.includes(f) ? 'selected' : ''}`}>
                <input type="checkbox" checked={form.facilities.includes(f)} onChange={() => toggleFacility(f)} />
                {f}
              </label>
            ))}
          </div>
        </section>

        <section className="form-section">
          <h3>Images (max 5)</h3>
          <input type="file" accept="image/*" multiple onChange={e => setImages(Array.from(e.target.files).slice(0, 5))} className="file-input" />
          {images.length > 0 && (
            <div className="image-preview">
              {images.map((img, i) => (
                <img key={i} src={URL.createObjectURL(img)} alt="" className="preview-img" />
              ))}
            </div>
          )}
        </section>

        <div className="form-actions">
          <button type="button" onClick={() => navigate('/owner/theatres')} className="btn-outline">Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Theatre' : 'Add Theatre'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TheatreForm
