import { AiOutlineLoading3Quarters } from "react-icons/ai";

// size: "sm" | "md" | "lg" | "full"
const sizeMap = {
    sm: "text-lg",
    md: "text-3xl",
    lg: "text-5xl",
    full: "text-5xl",
};

const Loader = ({ size = "md" }) => {
    if (size === "full") {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-primary-bg)]/80 backdrop-blur-sm">
                <AiOutlineLoading3Quarters className="animate-spin text-5xl text-[var(--color-primary)]" />
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center py-8">
            <AiOutlineLoading3Quarters className={`animate-spin text-[var(--color-primary)] ${sizeMap[size]}`} />
        </div>
    );
};

export default Loader;
