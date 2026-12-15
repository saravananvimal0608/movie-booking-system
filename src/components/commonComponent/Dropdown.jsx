import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdKeyboardArrowDown, MdCheck } from "react-icons/md";

/**
 * Dropdown — reusable select replacement
 *
 * Props:
 *   value        — current selected value
 *   onChange     — (value) => void
 *   options      — [{ label, value }]
 *   placeholder  — string shown when nothing selected
 *   className    — extra classes on the trigger button
 *   disabled     — boolean
 */
const Dropdown = ({ value, onChange, options = [], placeholder = "Select...", className = "", disabled = false }) => {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState(null);
    const [search, setSearch] = useState("");
    const ref = useRef(null);
    const btnRef = useRef(null);
    const menuRef = useRef(null);
    const searchRef = useRef(null);

    const selected = options.find(o => o.value === value);
    const showSearch = options.length > 1;
    const filteredOptions = showSearch && search.trim()
        ? options.filter(o => o.label.toLowerCase().includes(search.trim().toLowerCase()))
        : options;

    useEffect(() => {
        const handler = (e) => {
            if (ref.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
            setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    useEffect(() => {
        if (open && searchRef.current) setTimeout(() => searchRef.current?.focus(), 0);
        if (!open) setSearch("");
    }, [open]);

    // menu is portaled to body with fixed position — escapes overflow clipping in modals
    useEffect(() => {
        if (!open) return;
        const updatePos = () => {
            const r = btnRef.current?.getBoundingClientRect();
            if (!r) return;
            // estimated real height: ~36px/option + padding, capped at max-h-56
            const estH = Math.min((options.length || 1) * 36 + 10, 230);
            setPos({
                trigger: r,
                left: r.left,
                width: r.width,
                up: window.innerHeight - r.bottom < estH + 8 && r.top > estH,
            });
        };
        updatePos();
        window.addEventListener("resize", updatePos);
        window.addEventListener("scroll", updatePos, true);
        return () => {
            window.removeEventListener("resize", updatePos);
            window.removeEventListener("scroll", updatePos, true);
        };
    }, [open]);

    // measure the real menu height so an upward-opening menu hugs the trigger
    useLayoutEffect(() => {
        if (!open || pos?.top !== undefined || !menuRef.current) return;
        const h = menuRef.current.offsetHeight;
        const top = pos.up
            ? Math.max(6, pos.trigger.top - h - 6)
            : pos.trigger.bottom + 6;
        setPos(p => ({ ...p, top }));
    }, [open, pos]);

    const pick = (val) => { onChange(val); setOpen(false); setSearch(""); };

    return (
        <div ref={ref} className={`relative ${className}`}>
            {/* Trigger */}
            <button
                ref={btnRef}
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setOpen(p => !p)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-sm transition-colors
                    bg-[var(--color-secondary-bg)] border-[var(--color-border)] text-[var(--color-text)]
                    hover:border-[var(--color-primary)] focus:outline-none focus:border-[var(--color-primary)]
                    disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer
                    ${open ? "border-[var(--color-primary)]" : ""}`}
            >
                <span className={selected ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)]"}>
                    {selected ? selected.label : placeholder}
                </span>
                <MdKeyboardArrowDown className={`shrink-0 text-[var(--color-text-muted)] transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            </button>

            {/* Menu */}
            {open && pos && createPortal(
                <ul
                    ref={menuRef}
                    style={{ top: pos.top ?? -9999, left: pos.left, width: pos.width, visibility: pos.top === undefined ? "hidden" : "visible" }}
                    className="fixed z-[100] max-h-72 overflow-y-auto sidebar-scroll m-0 p-1 list-none rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)] shadow-2xl"
                >
                    {showSearch && (
                        <li className="px-2 pt-2 pb-1 sticky top-0 bg-[var(--color-card-bg)] z-10">
                            <input
                                ref={searchRef}
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                onMouseDown={e => e.stopPropagation()}
                                placeholder="Search..."
                                className="w-full px-3 py-1.5 rounded-lg text-xs bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] placeholder-[var(--color-text-muted)]"
                            />
                        </li>
                    )}
                    {filteredOptions.length === 0 ? (
                        <li className="px-3 py-2 text-xs text-[var(--color-text-muted)] text-center">No results</li>
                    ) : filteredOptions.map(opt => (
                        <li
                            key={opt.value}
                            onMouseDown={(e) => { e.preventDefault(); pick(opt.value); }}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors
                                ${opt.value === value
                                    ? "bg-[var(--color-primary)]/15 text-[var(--color-primary)]"
                                    : "text-[var(--color-text)] hover:bg-[var(--color-secondary-bg)]"
                                }`}
                        >
                            <span>{opt.label}</span>
                            {opt.value === value && <MdCheck className="text-[var(--color-primary)] shrink-0" />}
                        </li>
                    ))}
                </ul>,
                document.body
            )}
        </div>
    );
};

export default Dropdown;
