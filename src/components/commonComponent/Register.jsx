import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdPersonAdd, MdLocalMovies, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import Dropdown from "./Dropdown";
import DatePicker from "./DatePicker";

const GENDERS = [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Others", value: "Others" },
];

const ROLES = [
    { label: "User", value: "USER" },
    { label: "Theatre Owner", value: "TheatreOwner" },
    { label: "Super Admin", value: "SUPER_ADMIN" },
];

const inputClass =
    "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";
const btnClass =
    "w-full py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed";

const defaultForm = { firstName: "", lastName: "", email: "", gender: "", dob: "", password: "", role: "USER" };

/**
 * Reusable Register — two-step flow (details -> email OTP verification).
 *
 * Props:
 *   adminMode — true uses `user/registerUserSuperAdmin` (adds a Role selector),
 *               false uses public `user/register`
 *   variant   — "page" centers a card (public /register), "panel" renders Title + wide card (admin panel)
 *   onSuccess — called after OTP verified (default: public -> /login, admin -> navigate(-1))
 */
const Register = ({ adminMode = false, variant = "page", onSuccess }) => {
    const navigate = useNavigate();
    const [form, setForm] = useState(defaultForm);
    // const [step, setStep] = useState("form"); // OTP step disabled for testing
    // const [userId, setUserId] = useState("");
    // const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const today = new Date().toISOString().split("T")[0];
    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await commonApi({
                method: "POST",
                endpoint: adminMode ? "user/registerUserSuperAdmin" : "user/register",
                data: { ...form, ...(adminMode ? {} : { role: undefined }) },
            });
            if (res.data.success) {
                // setUserId(res.data.userId);
                // setStep("otp"); // OTP verification disabled for testing
                toast.success(adminMode ? "User added successfully" : "Registered successfully");
                if (onSuccess) onSuccess();
                else navigate(adminMode ? -1 : "/login");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    // const handleVerify = async (e) => {
    //     e.preventDefault();
    //     setLoading(true);
    //     try {
    //         const res = await commonApi({
    //             method: "POST",
    //             endpoint: "user/verify-otp",
    //             data: { userId, otp },
    //         });
    //         if (res.data.success) {
    //             toast.success("Email verified successfully");
    //             if (onSuccess) onSuccess();
    //             else navigate(adminMode ? -1 : "/login");
    //         }
    //     } catch (error) {
    //         toast.error(error.response?.data?.message || "Invalid or expired OTP");
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    const fields = (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className={labelClass}>First Name *</label>
                <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First name" required className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Last Name *</label>
                <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last name" required className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Email *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required className={inputClass} />
            </div>
            <div>
                <label className={labelClass}>Password *</label>
                <div className="relative">
                    <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={handleChange} placeholder="Enter password" required className={`${inputClass} pr-11`} />
                    <button
                        type="button"
                        onClick={() => setShowPassword(p => !p)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 p-0 text-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer transition-colors"
                    >
                        {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
                    </button>
                </div>
            </div>
            <div>
                <label className={labelClass}>Gender *</label>
                <Dropdown value={form.gender} onChange={v => setForm(p => ({ ...p, gender: v }))} options={GENDERS} placeholder="Select gender" />
            </div>
            <div>
                <label className={labelClass}>Date of Birth *</label>
                <DatePicker value={form.dob} onChange={v => setForm(p => ({ ...p, dob: v }))} max={today} placeholder="Select date of birth" />
            </div>
            {adminMode && (
                <div>
                    <label className={labelClass}>Role *</label>
                    <Dropdown value={form.role} onChange={v => setForm(p => ({ ...p, role: v }))} options={ROLES} placeholder="Select role" />
                </div>
            )}
        </div>
    );

    const submitBtn = (
        <button type="submit" disabled={loading || !form.gender || !form.dob} className={`${btnClass} mt-6 flex items-center justify-center gap-2`}>
            <MdPersonAdd /> {loading ? "Registering..." : (adminMode ? "Add User" : "Create Account")}
        </button>
    );

    const card = variant === "page" ? (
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
                    <h2 className="text-3xl font-bold text-white leading-snug m-0">Your movie night starts here.</h2>
                    <p className="text-white/70 text-sm mt-3 m-0 leading-relaxed">
                        Create an account to book tickets at your favourite theatres, pick your seats, and skip the queue.
                    </p>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleRegister} className="p-8 md:p-10">
                <h1 className="m-0 mb-1.5 text-2xl font-bold text-[var(--color-text)]">Create Account</h1>
                <p className="m-0 mb-7 text-sm text-[var(--color-text-secondary)]">Register to book your favourite movies</p>
                {fields}
                {submitBtn}
                <p className="mt-5 text-xs text-center text-[var(--color-text-muted)]">
                    Already have an account?{" "}
                    <Link to="/login" className="text-[var(--color-primary)] font-semibold no-underline hover:underline">Sign in</Link>
                </p>
            </form>
        </div>
    ) : (
        <form onSubmit={handleRegister} className="w-full bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-6 md:p-8">
            {fields}
            {submitBtn}
        </form>
    );

    if (variant === "panel") {
        return (
            <div className="flex flex-col gap-6">
                <Title title="Add User" subtitle="Register a new user" />
                {card}
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[var(--color-primary-bg)] px-6 py-8">
            {card}
        </div>
    );
};

export default Register;
