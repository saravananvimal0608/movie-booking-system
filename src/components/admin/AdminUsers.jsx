import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdSearch, MdPeople, MdClose, MdPersonAdd, MdEdit, MdDelete } from "react-icons/md";
import { commonApi } from "../../common/instance";
import Title from "../commonComponent/Title";
import Loader from "../commonComponent/Loader";
import EmptyState from "../commonComponent/EmptyState";
import Dropdown from "../commonComponent/Dropdown";
import DatePicker from "../commonComponent/DatePicker";
import Pagination from "../commonComponent/Pagination";
import Modal from "../commonComponent/Modal";
import ConfirmModal from "../commonComponent/ConfirmModal";

const ROLE_STYLE = {
    SUPER_ADMIN:   "bg-red-500/15 text-red-400 border-red-500/30",
    TheatreOwner:  "bg-purple-500/15 text-purple-400 border-purple-500/30",
    USER:          "bg-blue-500/15 text-blue-400 border-blue-500/30",
};

const STATUS_STYLE = {
    ACTIVE:   "bg-green-500/15 text-green-400 border-green-500/30",
    INACTIVE: "bg-gray-500/15 text-gray-400 border-gray-500/30",
    BLOCKED:  "bg-red-500/15 text-red-400 border-red-500/30",
};

const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const inputClass = "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

const GENDER_OPTIONS = [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Others", value: "Others" },
];

const ROLE_OPTIONS = [
    { label: "User", value: "USER" },
    { label: "Theatre Owner", value: "TheatreOwner" },
    { label: "Super Admin", value: "SUPER_ADMIN" },
];

const STATUS_OPTIONS = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
    { label: "Blocked", value: "BLOCKED" },
];

const AdminUsers = () => {
    const navigate = useNavigate();
    const [users,   setUsers]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [search,  setSearch]  = useState("");
    const [filterRole,   setFilterRole]   = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({});
    const [editLoading, setEditLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;

    useEffect(() => {
        commonApi({ endpoint: "user/" })
            .then(res => setUsers(res.data.data.filter((d) => d.role !== "SUPER_ADMIN") || []))
            .catch(console.log)
            .finally(() => setLoading(false));
    }, []);

    const filtered = users.filter(u => {
        const q = search.toLowerCase();
        const matchSearch = !q || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(q);
        const matchRole   = !filterRole   || u.role   === filterRole;
        const matchStatus = !filterStatus || u.status === filterStatus;
        return matchSearch && matchRole && matchStatus;
    });

    const hasFilters = search || filterRole || filterStatus;

    // back to page 1 whenever filters change
    useEffect(() => { setPage(1); }, [search, filterRole, filterStatus]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const pageRows = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

    const openEdit = (u) => {
        setEditTarget(u);
        setForm({
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            gender: u.gender || "",
            dob: u.dob?.split("T")[0] || "",
            role: u.role,
            status: u.status,
        });
    };

    const handleUpdate = async () => {
        if (!form.firstName || !form.lastName || !form.email || !form.gender || !form.dob) {
            toast.error("All fields are required");
            return;
        }
        setEditLoading(true);
        try {
            const res = await commonApi({ method: "PUT", endpoint: `user/update/${editTarget._id}`, data: form });
            setUsers(p => p.map(u => u._id === editTarget._id ? res.data.data : u));
            setEditTarget(null);
            toast.success("User updated successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update user");
        } finally {
            setEditLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `user/delete/${deleteTarget}` });
            setUsers(p => p.filter(u => u._id !== deleteTarget));
            toast.success("User deleted successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete user");
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <Title title="Users" subtitle="All registered users on the platform">
                <button onClick={() => navigate("/admin/addUser")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold border-0 cursor-pointer hover:opacity-90 transition-opacity">
                    <MdPersonAdd /> Add User
                </button>
            </Title>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
                </div>
                <Dropdown value={filterRole} onChange={setFilterRole} className="min-w-[150px]"
                    options={[{ label: "All Roles", value: "" }, { label: "User", value: "USER" }, { label: "Theatre Owner", value: "TheatreOwner" }]} />
                <Dropdown value={filterStatus} onChange={setFilterStatus} className="min-w-[140px]"
                    options={[{ label: "All Status", value: "" }, { label: "Active", value: "ACTIVE" }, { label: "Inactive", value: "INACTIVE" }, { label: "Blocked", value: "BLOCKED" }]} />
                {hasFilters && (
                    <button onClick={() => { setSearch(""); setFilterRole(""); setFilterStatus(""); }}
                        className="flex items-center gap-1 px-3 py-2.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)]">
                        <MdClose /> Clear
                    </button>
                )}
                <span className="ml-auto text-xs text-[var(--color-text-muted)]">{filtered.length} user{filtered.length !== 1 ? "s" : ""}</span>
            </div>

            {loading ? <Loader /> : filtered.length === 0 ? (
                <EmptyState icon={MdPeople} title="No Users Found" message="No users match your filters." />
            ) : (
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card-bg)] overflow-hidden">
                    <div className="overflow-x-auto custom-scroll">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[var(--color-border)] bg-[var(--color-secondary-bg)]">
                                {["No", "Name", "Email", "Gender", "Role", "Status", "Joined", "Actions"].map((h, i) => (
                                    <th key={h} className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] ${i === 0 ? "w-10 text-center" : h === "Actions" ? "text-right" : "text-left"}`}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {pageRows.map((u, idx) => (
                                <tr key={u._id} className={`border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-secondary-bg)]/60 transition-colors ${idx % 2 !== 0 ? "bg-[var(--color-primary-bg)]/30" : ""}`}>
                                    <td className="px-5 py-4 text-center text-xs text-[var(--color-text-muted)]">{(safePage - 1) * PER_PAGE + idx + 1}</td>
                                    <td className="px-5 py-4 font-semibold text-[var(--color-text)] whitespace-nowrap">{u.firstName} {u.lastName}</td>
                                    <td className="px-5 py-4 text-[var(--color-text-secondary)]">{u.email}</td>
                                    <td className="px-5 py-4 text-[var(--color-text-muted)] capitalize">{u.gender || "—"}</td>
                                    <td className="px-5 py-4">
                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${ROLE_STYLE[u.role] ?? ROLE_STYLE.USER}`}>{u.role}</span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLE[u.status] ?? STATUS_STYLE.INACTIVE}`}>{u.status}</span>
                                    </td>
                                    <td className="px-5 py-4 text-[var(--color-text-muted)] whitespace-nowrap">{formatDate(u.createdAt)}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg bg-blue-500/10 text-[var(--color-primary)] border border-blue-500/30 hover:bg-blue-500/20 transition-colors cursor-pointer"><MdEdit /></button>
                                            <button onClick={() => setDeleteTarget(u._id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors cursor-pointer"><MdDelete /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>

                    {/* Pagination */}
                    <Pagination
                        page={safePage}
                        totalPages={totalPages}
                        onChange={setPage}
                        total={filtered.length}
                        perPage={PER_PAGE}
                    />
                </div>
            )}

            {/* Edit Modal */}
            {editTarget && (
                <Modal onClose={() => setEditTarget(null)}>
                    <div className="w-full max-w-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Edit User</h2>
                            <button onClick={() => setEditTarget(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>First Name</label>
                                <input value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Last Name</label>
                                <input value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} className={inputClass} />
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass}>Email</label>
                                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Gender</label>
                                <Dropdown value={form.gender} onChange={v => setForm(p => ({ ...p, gender: v }))} options={GENDER_OPTIONS} placeholder="Select gender" />
                            </div>
                            <div>
                                <label className={labelClass}>Date of Birth</label>
                                <DatePicker
                                    value={form.dob}
                                    onChange={v => setForm(p => ({ ...p, dob: v }))}
                                    max={new Date().toISOString().split("T")[0]}
                                    placeholder="Select date of birth"
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Role</label>
                                <Dropdown value={form.role} onChange={v => setForm(p => ({ ...p, role: v }))} options={ROLE_OPTIONS} placeholder="Select role" />
                            </div>
                            <div>
                                <label className={labelClass}>Status</label>
                                <Dropdown value={form.status} onChange={v => setForm(p => ({ ...p, status: v }))} options={STATUS_OPTIONS} placeholder="Select status" />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => setEditTarget(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleUpdate} disabled={editLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">{editLoading ? "Saving..." : "Save Changes"}</button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Delete Confirmation */}
            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this user?"
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
};

export default AdminUsers;
