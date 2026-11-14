import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [step, setStep] = useState(1)
  const [mobileNo, setMobileNo] = useState('')

  const handleSendOtp = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/user/login', { mobileNo })
      toast.success(data.message)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/user/login/verify-otp', { mobileNo })
      login(data.user, data.token)
      toast.success('Login successful!')
      if (data.user.role === 'TheatreOwner') navigate('/owner/theatres')
      else if (data.user.role === 'SUPER_ADMIN') navigate('/admin/theatres')
      else navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{step === 1 ? 'Welcome Back' : 'Verify OTP'}</h2>
        <p className="auth-subtitle">
          {step === 1 ? 'Login to your account' : `OTP sent to ${mobileNo}`}
        </p>

        {step === 1 ? (
          <form onSubmit={handleSendOtp}>
            <div className="form-group">
              <label>Mobile Number</label>
              <input
                type="text"
                value={mobileNo}
                onChange={(e) => setMobileNo(e.target.value)}
                placeholder="9876543210"
                required
              />
            </div>
            <button type="submit" className="btn-primary btn-full">Send OTP</button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="otp-info">
              <p>For development, OTP verification is auto-approved.</p>
            </div>
            <button type="submit" className="btn-primary btn-full">Verify & Login</button>
            <button type="button" className="btn-secondary btn-full" onClick={() => setStep(1)}>Back</button>
          </form>
        )}

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
