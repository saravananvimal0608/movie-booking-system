import { MdOutlineInbox } from "react-icons/md";

const EmptyState = ({
    icon: Icon = MdOutlineInbox,
    title = "No Data Found",
    message,
    children,
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--color-card-bg)] border border-[var(--color-border)] flex items-center justify-center mb-4">
                <Icon className="text-3xl text-[var(--color-text-muted)]" />
            </div>
            <h3 className="m-0 text-base font-semibold text-[var(--color-text)]">{title}</h3>
            {message && (
                <p className="mt-1.5 mb-0 text-sm text-[var(--color-text-muted)] max-w-xs">
                    {message}
                </p>
            )}
            {children && <div className="mt-4">{children}</div>}
        </div>
    );
};

export default EmptyState;
