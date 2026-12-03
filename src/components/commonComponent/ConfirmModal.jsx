import { MdWarningAmber } from "react-icons/md";

const ConfirmModal = ({ message = "Are you sure you want to delete this?", onConfirm, onCancel }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col items-center gap-4 shadow-2xl">
                <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 text-3xl">
                    <MdWarningAmber />
                </div>
                <div className="text-center">
                    <h3 className="text-base font-bold text-[var(--color-text)] m-0 mb-1">Confirm Delete</h3>
                    <p className="text-sm text-[var(--color-text-secondary)] m-0">{message}</p>
                </div>
                <div className="flex gap-3 w-full">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 py-2 rounded-lg text-sm font-semibold bg-red-500 text-white hover:bg-red-600 transition-colors cursor-pointer border-0"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
