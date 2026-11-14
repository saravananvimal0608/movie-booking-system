import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'

const Register = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [userId, setUserId] = useState('')
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', mobileNo: '', gender: 'Male', dob: ''
  })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleRegister = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/user/register', form)
      setUserId(data.userId)
      toast.success(data.message)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/user/verify-otp', { userId })
      toast.success(data.message)
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{step === 1 ? 'Create Account' : 'Verify OTP'}</h2>
        <p className="auth-subtitle">
          {step === 1 ? 'Join CineBook today' : `OTP sent to ${form.mobileNo}`}
        </p>

        {step === 1 ? (
          <form onSubmit={handleRegister}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="John" required />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Doe" required />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@example.com" required />
            </div>
            <div className="form-group">
              <label>Mobile Number</label>
              <input name="mobileNo" value={form.mobileNo} onChange={handleChange} placeholder="9876543210" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Others</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <input name="dob" type="date" value={form.dob} onChange={handleChange} required />
              </div>
            </div>
            <button type="submit" className="btn-primary btn-full">Send OTP</button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="otp-info">
              <p>For development, OTP verification is auto-approved.</p>
            </div>
            <button type="submit" className="btn-primary btn-full">Verify & Continue</button>
            <button type="button" className="btn-secondary btn-full" onClick={() => setStep(1)}>Back</button>
          </form>
        )}

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
