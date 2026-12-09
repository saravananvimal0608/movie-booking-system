import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdVisibility, MdVisibilityOff, MdLocalMovies } from "react-icons/md";
import { commonApi } from "../common/instance";


const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await commonApi({ method: "POST", endpoint: "user/login", data: { email, password } });
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.user.role);
        localStorage.setItem("firstName", res.data.user.firstName);
        toast.success("Login successful");
        const role = res.data.user.role;
        if (role === "SUPER_ADMIN") navigate("/admin");
        else if (role === "TheatreOwner") navigate("/theatre");
        else navigate("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // const verifyOtp = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   try {
  //     const res = await commonApi({ method: "POST", endpoint: "user/login/verify-otp", data: { email: email, otp: otp } });
  //     if (res.data.success) {
  //       localStorage.setItem("token", res.data.token);
  //       localStorage.setItem("role", res.data.user.role);
  //       localStorage.setItem("firstName", res.data.user.firstName);
  //       toast.success("Login successful");
  //       const role = res.data.user.role;
  //       if (role === "SUPER_ADMIN") navigate("/admin");
  //       else if (role === "TheatreOwner") navigate("/theatre");
  //       else navigate("/");
  //     }
  //   } catch (error) {
  //     toast.error(error.response?.data?.message || "Invalid or expired OTP");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const inputClass =
    "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-base text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[var(--color-primary-bg)] px-6 py-8">
      <div className="w-full max-w-4xl grid md:grid-cols-[1fr_1.2fr] rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-2xl bg-[var(--color-secondary-bg)]">

        {/* Brand panel */}
        <div className="hidden md:flex relative flex-col justify-between p-9 overflow-hidden bg-gradient-to-br from-[var(--color-primary)] via-[#6d28d9] to-[#1e1b4b]">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-10 w-72 h-72 rounded-full bg-black/20" />
          <div className="relative flex items-center gap-2">
            <MdLocalMovies className="text-3xl text-white" />
            <span className="text-2xl font-bold text-white">CineBook</span>
          </div>
          <div className="relative">
            <h2 className="text-3xl font-bold text-white leading-snug m-0">The show must go on.</h2>
            <p className="text-white/70 text-sm mt-3 m-0 leading-relaxed">
              Sign in to book tickets, manage your theatres, or pick up right where you left off.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="p-8 md:p-10">
          <h1 className="m-0 mb-1.5 text-2xl font-bold text-[var(--color-text)]">
            Welcome Back
          </h1>
          <p className="m-0 mb-7 text-sm text-[var(--color-text-secondary)]">
            Login with your email to continue
          </p>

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
            <label htmlFor="password" className="text-sm text-[var(--color-text-secondary)] mt-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 p-0 text-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer transition-colors"
              >
                {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-3 px-3 py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

        {/* OTP verification step — disabled for testing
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
        */}

          <p className="m-0 mt-6 text-xs text-center text-[var(--color-text-muted)]">
            New here?{" "}
            <Link to="/register" className="text-[var(--color-primary)] font-semibold no-underline hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
