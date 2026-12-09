import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdCalendarToday, MdChevronLeft, MdChevronRight } from "react-icons/md";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

const parseDate = (val) => val ? new Date(val + "T00:00:00") : null;
const toValue   = (d)   => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const formatDisplay = (val) => {
    const d = parseDate(val);
    if (!d) return "";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

/**
 * DatePicker
 * Props: value (YYYY-MM-DD), onChange, min (YYYY-MM-DD), max (YYYY-MM-DD), placeholder, disabled, className, align ("left" | "right")
 */
const DatePicker = ({ value, onChange, min, max, placeholder = "Select date", disabled = false, className = "", align = "left" }) => {
    const ref        = useRef(null);
    const btnRef     = useRef(null);
    const popupRef   = useRef(null);
    const [open, setOpen]       = useState(false);
    const [pos, setPos]         = useState(null);
    const today      = new Date(); today.setHours(0, 0, 0, 0);
    const minDate    = min ? parseDate(min) : null;
    const maxDate    = max ? parseDate(max) : null;

    const initView = () => {
        const d = parseDate(value) || today;
        return { month: d.getMonth(), year: d.getFullYear() };
    };
    const [view, setView] = useState(initView);

    useEffect(() => {
        if (open) setView(initView());
    }, [open]);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current?.contains(e.target) || popupRef.current?.contains(e.target)) return;
            setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // popup is portaled to body with fixed position — escapes overflow clipping in modals
    useEffect(() => {
        if (!open) return;
        const POPUP_H = 340;
        const POPUP_W = 280;
        const updatePos = () => {
            const r = btnRef.current?.getBoundingClientRect();
            if (!r) return;
            const top = window.innerHeight - r.bottom >= POPUP_H + 8
                ? r.bottom + 6
                : Math.max(6, r.top - POPUP_H - 6);
            const left = align === "right"
                ? Math.max(6, r.right - POPUP_W)
                : Math.min(r.left, window.innerWidth - POPUP_W - 6);
            setPos({ top, left });
        };
        updatePos();
        window.addEventListener("resize", updatePos);
        window.addEventListener("scroll", updatePos, true);
        return () => {
            window.removeEventListener("resize", updatePos);
            window.removeEventListener("scroll", updatePos, true);
        };
    }, [open, align]);

    const prevMonth = () => setView(v => {
        const d = new Date(v.year, v.month - 1);
        return { month: d.getMonth(), year: d.getFullYear() };
    });
    const nextMonth = () => setView(v => {
        const d = new Date(v.year, v.month + 1);
        return { month: d.getMonth(), year: d.getFullYear() };
    });

    const firstDay  = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

    // selectable year range — clamped by min/max when provided
    const minYear = (minDate || new Date(1900, 0, 1)).getFullYear();
    const maxYear = (maxDate || new Date(today.getFullYear() + 10, 11, 31)).getFullYear();
    const YEARS = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);

    const selectClass = "bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-xs font-semibold rounded-md px-1.5 py-1 outline-none cursor-pointer [color-scheme:dark]";

    const isDisabled = (day) => {
        const d = new Date(view.year, view.month, day);
        if (minDate && d < minDate) return true;
        if (maxDate && d > maxDate) return true;
        return false;
    };
    const isSelected = (day) => {
        const d = new Date(view.year, view.month, day);
        return value === toValue(d);
    };
    const isToday = (day) => {
        const d = new Date(view.year, view.month, day);
        return toValue(d) === toValue(today);
    };

    const select = (day) => {
        onChange(toValue(new Date(view.year, view.month, day)));
        setOpen(false);
    };

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    return (
        <div ref={ref} className={`relative ${className}`}>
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
                <span className={value ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)]"}>
                    {value ? formatDisplay(value) : placeholder}
                </span>
                <MdCalendarToday className="shrink-0 text-[var(--color-text-muted)] text-base" />
            </button>

            {open && pos && createPortal(
                <div ref={popupRef} style={{ top: pos.top, left: pos.left }} className="fixed z-[100] bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-xl shadow-2xl p-3 w-[280px]">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                        <button type="button" onClick={prevMonth}
                            className="p-1 rounded-lg bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-secondary-bg)] cursor-pointer transition-colors">
                            <MdChevronLeft className="text-lg" />
                        </button>
                        <div className="flex items-center gap-1.5">
                            <select
                                value={view.month}
                                onChange={e => setView(v => ({ ...v, month: Number(e.target.value) }))}
                                className={selectClass}
                            >
                                {MONTHS.map((m, i) => <option key={m} value={i}>{m.slice(0, 3)}</option>)}
                            </select>
                            <select
                                value={view.year}
                                onChange={e => setView(v => ({ ...v, year: Number(e.target.value) }))}
                                className={selectClass}
                            >
                                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                        <button type="button" onClick={nextMonth}
                            className="p-1 rounded-lg bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-secondary-bg)] cursor-pointer transition-colors">
                            <MdChevronRight className="text-lg" />
                        </button>
                    </div>

                    {/* Day headers */}
                    <div className="grid grid-cols-7 mb-1">
                        {DAYS.map(d => (
                            <span key={d} className="text-center text-[10px] font-semibold text-[var(--color-text-muted)] py-1">{d}</span>
                        ))}
                    </div>

                    {/* Cells */}
                    <div className="grid grid-cols-7 gap-y-0.5">
                        {cells.map((day, i) => (
                            <div key={i} className="flex items-center justify-center">
                                {day ? (
                                    <button
                                        type="button"
                                        disabled={isDisabled(day)}
                                        onClick={() => !isDisabled(day) && select(day)}
                                        className={`w-8 h-8 rounded-lg text-xs font-medium border-0 transition-colors cursor-pointer
                                            ${isSelected(day)
                                                ? "bg-[var(--color-primary)] text-white"
                                                : isToday(day)
                                                    ? "bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-bold"
                                                    : "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-secondary-bg)]"
                                            }
                                            ${isDisabled(day) ? "opacity-30 cursor-not-allowed" : ""}`}
                                    >
                                        {day}
                                    </button>
                                ) : <span />}
                            </div>
                        ))}
                    </div>

                    {/* Today shortcut */}
                    {(!minDate || today >= minDate) && (!maxDate || today <= maxDate) ? (
                        <button type="button" onClick={() => { onChange(toValue(today)); setOpen(false); }}
                            className="mt-3 w-full py-1.5 rounded-lg text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-primary)]/10 border-0 cursor-pointer hover:bg-[var(--color-primary)]/20 transition-colors">
                            Today
                        </button>
                    ) : null}
                </div>,
                document.body
            )}
        </div>
    );
};

export default DatePicker;
