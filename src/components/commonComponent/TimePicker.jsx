import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdAccessTime } from "react-icons/md";

const HOURS   = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")); // 01–12
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));     // 00–59

const parse24 = (val) => {
    if (!val) return { h: "12", m: "00", period: "AM" };
    const [hStr, mStr] = val.split(":");
    let h = parseInt(hStr, 10);
    const period = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return { h: String(h).padStart(2, "0"), m: mStr || "00", period };
};

const to24 = (h, m, period) => {
    let hour = parseInt(h, 10);
    if (period === "AM" && hour === 12) hour = 0;
    if (period === "PM" && hour !== 12) hour += 12;
    return `${String(hour).padStart(2, "0")}:${m}`;
};

const formatDisplay = (val) => {
    if (!val) return "";
    const { h, m, period } = parse24(val);
    return `${h}:${m} ${period}`;
};

const ScrollColumn = ({ items, selected, onSelect }) => {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const idx = items.indexOf(selected);
        if (idx !== -1) el.scrollTop = idx * 36;
    }, [selected, items]);

    return (
        <div ref={ref} className="h-[144px] overflow-y-auto sidebar-scroll flex flex-col snap-y snap-mandatory scroll-smooth">
            {items.map(item => (
                <button
                    key={item}
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); onSelect(item); }}
                    className={`h-9 shrink-0 flex items-center justify-center text-sm font-medium rounded-lg border-0 cursor-pointer snap-start transition-colors
                        ${item === selected
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] hover:text-[var(--color-text)]"
                        }`}
                >
                    {item}
                </button>
            ))}
        </div>
    );
};

/**
 * TimePicker
 * Props: value (HH:MM 24h), onChange, placeholder, disabled, className, align ("left" | "right")
 */
const TimePicker = ({ value, onChange, placeholder = "Select time", disabled = false, className = "", align = "left" }) => {
    const ref = useRef(null);
    const btnRef = useRef(null);
    const popupRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState(null);
    const { h, m, period } = parse24(value);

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
        const EST_H = 250;
        const POPUP_W = 220;
        const updatePos = () => {
            const r = btnRef.current?.getBoundingClientRect();
            if (!r) return;
            const left = align === "right"
                ? Math.max(6, Math.min(r.right - POPUP_W, window.innerWidth - POPUP_W - 6))
                : Math.min(r.left, window.innerWidth - POPUP_W - 6);
            setPos({
                trigger: r,
                left,
                up: window.innerHeight - r.bottom < EST_H + 8 && r.top > EST_H,
            });
        };
        updatePos();
        window.addEventListener("resize", updatePos);
        window.addEventListener("scroll", updatePos, true);
        return () => {
            window.removeEventListener("resize", updatePos);
            window.removeEventListener("scroll", updatePos, true);
        };
    }, [open, align]);

    // measure the real popup height so an upward-opening popup hugs the trigger
    useLayoutEffect(() => {
        if (!open || pos?.top !== undefined || !popupRef.current) return;
        const h = popupRef.current.offsetHeight;
        const top = pos.up
            ? Math.max(6, pos.trigger.top - h - 6)
            : pos.trigger.bottom + 6;
        setPos(p => ({ ...p, top }));
    }, [open, pos]);

    const update = (newH, newM, newPeriod) => onChange(to24(newH, newM, newPeriod));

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
                <MdAccessTime className="shrink-0 text-[var(--color-text-muted)] text-base" />
            </button>

            {open && pos && createPortal(
                <div ref={popupRef} style={{ top: pos.top ?? -9999, left: pos.left, visibility: pos.top === undefined ? "hidden" : "visible" }} className="fixed z-[100] bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-xl shadow-2xl p-3 w-[220px]">
                    <p className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-2 text-center">
                        {formatDisplay(value) || "Pick a time"}
                    </p>

                    <div className="flex gap-2">
                        {/* Hours */}
                        <div className="flex-1 flex flex-col gap-1">
                            <span className="text-[10px] text-center text-[var(--color-text-muted)] font-semibold">HR</span>
                            <ScrollColumn items={HOURS} selected={h} onSelect={v => update(v, m, period)} />
                        </div>

                        <div className="flex items-center justify-center text-[var(--color-text-muted)] font-bold text-lg pb-1">:</div>

                        {/* Minutes */}
                        <div className="flex-1 flex flex-col gap-1">
                            <span className="text-[10px] text-center text-[var(--color-text-muted)] font-semibold">MIN</span>
                            <ScrollColumn items={MINUTES} selected={m} onSelect={v => update(h, v, period)} />
                        </div>

                        {/* AM / PM */}
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] text-center text-[var(--color-text-muted)] font-semibold">　</span>
                            <div className="flex flex-col gap-1 justify-center h-[144px]">
                                {["AM", "PM"].map(p => (
                                    <button
                                        key={p}
                                        type="button"
                                        onMouseDown={(e) => { e.preventDefault(); update(h, m, p); }}
                                        className={`px-2 py-2 rounded-lg text-xs font-bold border-0 cursor-pointer transition-colors
                                            ${period === p
                                                ? "bg-[var(--color-primary)] text-white"
                                                : "bg-[var(--color-secondary-bg)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button type="button" onClick={() => setOpen(false)}
                        className="mt-3 w-full py-1.5 rounded-lg text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-primary)]/10 border-0 cursor-pointer hover:bg-[var(--color-primary)]/20 transition-colors">
                        Done
                    </button>
                </div>,
                document.body
            )}
        </div>
    );
};

export default TimePicker;
