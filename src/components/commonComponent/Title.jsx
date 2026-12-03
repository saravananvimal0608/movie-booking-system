import { useNavigate } from "react-router-dom";
import { MdArrowBack } from "react-icons/md";

const Title = ({ title, subtitle, showBack = true, children }) => {

    const navigate = useNavigate();

    const capitalizeFirstLetter = (text = "") => {
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    return (
        <div className="relative mb-6 flex items-center justify-center rounded-xl border border-[var(--color-border)] bg-gradient-to-r from-[var(--color-header-bg)] via-[var(--color-secondary-bg)] to-[var(--color-header-bg)] px-14 py-4 shadow-lg">

            {showBack && (
                <button
                    onClick={() => navigate(-1)}
                    aria-label="Go back"
                    className="absolute left-4 flex items-center justify-center w-9 h-9 rounded-full border-0 bg-transparent text-xl text-[var(--color-text)] cursor-pointer transition-colors duration-200 hover:bg-[var(--color-card-bg)]"
                >
                    <MdArrowBack />
                </button>
            )}

            <div className="text-center">
                <h1 className="m-0 text-xl md:text-2xl font-bold tracking-wide text-[var(--color-text)]">
                    {capitalizeFirstLetter(title)}
                </h1>
                {subtitle && (
                    <p className="mt-1 mb-0 text-xs md:text-sm text-[var(--color-text-secondary)]">
                        {subtitle}
                    </p>
                )}
            </div>

            {children && <div className="absolute right-4">{children}</div>}

        </div>
    )
}

export default Title 
