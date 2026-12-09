import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { commonApi } from "../common/instance";


const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  // const [otp, setOtp] = useState("");
  // const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await commonApi({ method: "POST", endpoint: "user/login", data: { email: email } });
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
      <div className="w-full max-w-md bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-9 shadow-xl">
        <h1 className="m-0 mb-2 text-2xl font-bold text-center text-[var(--color-text)]">
          Welcome Back
        </h1>
        <p className="m-0 mb-6 text-sm text-center text-[var(--color-text-secondary)]">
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
          <button
            type="submit"
            disabled={loading}
            className="mt-2 px-3 py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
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

        <p className="m-0 mt-6 text-sm text-center text-[var(--color-text-muted)]">
          New here?{" "}
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="bg-transparent border-0 p-0 text-[var(--color-primary)] font-semibold cursor-pointer hover:underline"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
