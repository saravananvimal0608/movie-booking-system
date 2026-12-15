import { Link } from "react-router-dom";
import { MdLocalMovies, MdLocationOn, MdEmail, MdPhone } from "react-icons/md";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube } from "react-icons/fa";

const Footer = () => {
    const year = new Date().getFullYear();

    const linkClass = "text-sm text-[var(--user-text-secondary)]/70 hover:text-[#F84464] transition-colors no-underline";

    return (
        <footer className="bg-[var(--user-bg)] border-t border-[#E2D2BF] mt-10">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                    {/* Brand */}
                    <div className="flex flex-col gap-4">
                        <Link to="/" className="no-underline text-2xl font-bold tracking-tight w-fit">
                            <span className="text-[var(--user-text-secondary)]">cine</span>
                            <span className="text-[#F84464] italic">book</span>
                        </Link>
                        <p className="text-sm text-[var(--user-text-secondary)]/60 leading-relaxed m-0">
                            Your one-stop destination for booking movie tickets, discovering new releases, and exploring theatres near you.
                        </p>
                        {/* Social */}
                        <div className="flex items-center gap-3 mt-1">
                            {[
                                { icon: FaFacebookF,  href: "#" },
                                { icon: FaTwitter,    href: "#" },
                                { icon: FaInstagram,  href: "#" },
                                { icon: FaYoutube,    href: "#" },
                            ].map(({ icon: Icon, href }, i) => (
                                <Link key={i} to={href}
                                    className="w-8 h-8 rounded-full bg-[var(--user-text-secondary)]/10 flex items-center justify-center text-[var(--user-text-secondary)]/60 hover:bg-[#F84464] hover:text-white transition-colors">
                                    <Icon className="text-sm" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="flex flex-col gap-3">
                        <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 mb-1">Quick Links</p>
                        <Link to="/"        className={linkClass}>Home</Link>
                        <Link to="/movies"  className={linkClass}>Movies</Link>
                        <Link to="/login"   className={linkClass}>Sign In</Link>
                        <Link to="/register" className={linkClass}>Register</Link>
                        <Link to="/my-bookings" className={linkClass}>My Bookings</Link>
                    </div>

                    {/* Movies */}
                    <div className="flex flex-col gap-3">
                        <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 mb-1">Movies</p>
                        <Link to="/movies?status=RELEASED"  className={linkClass}>Now Showing</Link>
                        <Link to="/movies?status=UPCOMING"  className={linkClass}>Coming Soon</Link>
                        <Link to="/movies?genre=Action"     className={linkClass}>Action</Link>
                        <Link to="/movies?genre=Comedy"     className={linkClass}>Comedy</Link>
                        <Link to="/movies?genre=Drama"      className={linkClass}>Drama</Link>
                    </div>

                    {/* Contact */}
                    <div className="flex flex-col gap-3">
                        <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 mb-1">Contact Us</p>
                        <p className="flex items-start gap-2 text-sm text-[var(--user-text-secondary)]/70 m-0">
                            <MdLocationOn className="text-[#F84464] text-base shrink-0 mt-0.5" />
                            123, Anna Salai, Chennai, Tamil Nadu — 600002
                        </p>
                        <Link to="mailto:support@cinebook.in" className={`flex items-center gap-2 ${linkClass}`}>
                            <MdEmail className="text-[#F84464] text-base shrink-0" />
                            support@cinebook.in
                        </Link>
                        <Link to="tel:+918000000000" className={`flex items-center gap-2 ${linkClass}`}>
                            <MdPhone className="text-[#F84464] text-base shrink-0" />
                            +91 80000 00000
                        </Link>
                    </div>
                </div>

                {/* Divider + bottom bar */}
                <div className="border-t border-[#E2D2BF] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-xs text-[var(--user-text-secondary)]/50 m-0">
                        © {year} CineBook. All rights reserved.
                    </p>
                    <div className="flex items-center gap-4">
                        <Link to="#" className="text-xs text-[var(--user-text-secondary)]/50 hover:text-[#F84464] transition-colors no-underline">Privacy Policy</Link>
                        <Link to="#" className="text-xs text-[var(--user-text-secondary)]/50 hover:text-[#F84464] transition-colors no-underline">Terms of Use</Link>
                        <Link to="#" className="text-xs text-[var(--user-text-secondary)]/50 hover:text-[#F84464] transition-colors no-underline">FAQ</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
