import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdPersonAdd } from "react-icons/md";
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

const defaultForm = { firstName: "", lastName: "", email: "", gender: "", dob: "", role: "USER" };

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

    const card = (
        <form onSubmit={handleRegister} className={variant === "page" ? "w-full max-w-md bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-9 shadow-xl" : "w-full bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-6 md:p-8"}>
            {variant === "page" && (
                <>
                    <h1 className="m-0 mb-2 text-2xl font-bold text-center text-[var(--color-text)]">Create Account</h1>
                    <p className="m-0 mb-6 text-sm text-center text-[var(--color-text-secondary)]">Register to book your favourite movies</p>
                </>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className={labelClass}>First Name *</label>
                    <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First name" required className={inputClass} />
                </div>
                <div>
                    <label className={labelClass}>Last Name *</label>
                    <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last name" required className={inputClass} />
                </div>
                <div className="">
                    <label className={labelClass}>Email *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required className={inputClass} />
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
                    <div className="">
                        <label className={labelClass}>Role *</label>
                        <Dropdown value={form.role} onChange={v => setForm(p => ({ ...p, role: v }))} options={ROLES} placeholder="Select role" />
                    </div>
                )}
            </div>

            <button type="submit" disabled={loading || !form.gender || !form.dob} className={`${btnClass} mt-6 flex items-center justify-center gap-2`}>
                <MdPersonAdd /> {loading ? "Registering..." : (adminMode ? "Add User" : "Register")}
            </button>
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
