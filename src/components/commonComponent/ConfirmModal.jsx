import { MdWarningAmber } from "react-icons/md";
import Modal from "./Modal";
import { useEffect } from "react";

const ConfirmModal = ({ message = "Are you sure you want to delete this?", title, confirmLabel = "Delete", confirmClass = "bg-red-500 hover:bg-red-600", iconClass = "bg-red-500/10 border-red-500/30 text-red-400", onConfirm, onCancel }) => {


    useEffect(() => {
        console.log('hello')
    }, [])

    return (
        <Modal onClose={onCancel}>
            <div className="w-full max-w-sm bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col items-center gap-4 shadow-2xl">
                <div className={`w-14 h-14 rounded-full border flex items-center justify-center text-3xl ${iconClass}`}>
                    <MdWarningAmber />
                </div>
                <div className="text-center">
                    <h3 className="text-base font-bold text-[var(--color-text)] m-0 mb-1">{title ?? "Confirm Action"}</h3>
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
                        className={`flex-1 py-2 rounded-lg text-sm font-semibold text-white transition-colors cursor-pointer border-0 ${confirmClass}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
