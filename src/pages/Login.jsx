import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const API_URL = "http://localhost:5000/api/user";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/login`, { email });
      if (res.data.success) {
        setOtpSent(true);
        toast.success("OTP sent to your email");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/login/verify-otp`, { email, otp });
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.user.role);
        localStorage.setItem("firstName", res.data.user.firstName);
        toast.success("Login successful");
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-base text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[var(--color-primary-bg)] px-6 py-8">
      <div className="w-full max-w-md bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-9 shadow-xl">
        <h1 className="m-0 mb-2 text-2xl font-bold text-center text-[var(--color-text)]">
          Welcome Back
        </h1>
        <p className="m-0 mb-6 text-sm text-center text-[var(--color-text-secondary)]">
          {otpSent ? "Enter the OTP sent to your email" : "Login with your email to continue"}
        </p>

        {!otpSent ? (
          <form onSubmit={sendOtp} className="flex flex-col gap-2.5">
            <label htmlFor="email" className="text-sm text-[var(--color-text-secondary)]">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 px-3 py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="flex flex-col gap-2.5">
            <label htmlFor="otp" className="text-sm text-[var(--color-text-secondary)]">
              OTP
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength="6"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              className={`${inputClass} tracking-widest text-center`}
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 px-3 py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp("");
              }}
              className="mt-1 bg-transparent border-0 text-sm text-[var(--color-text-secondary)] cursor-pointer transition-colors duration-200 hover:text-[var(--color-text)]"
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
