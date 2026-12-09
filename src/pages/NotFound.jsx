import { Link } from "react-router-dom";
import { MdErrorOutline } from "react-icons/md";

const NotFound = () => (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <MdErrorOutline className="text-6xl text-[var(--color-primary)]" />
        <h1 className="text-5xl font-bold text-[var(--color-text)] m-0">404</h1>
        <p className="text-sm text-[var(--color-text-secondary)] m-0">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
            to="/"
            className="mt-2 px-6 py-2.5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold no-underline hover:opacity-90 transition-opacity"
        >
            Back to Home
        </Link>
    </div>
);

export default NotFound;
