import { useEffect, useState } from "react";

const useLocalStorage = (key, defaultValue) => {
    const [value, setValue] = useState(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored !== null ? JSON.parse(stored) : defaultValue;
        } catch {
            return defaultValue;
        }
    });

    const setStoredValue = (newValue) => {
        try {
            localStorage.setItem(key, JSON.stringify(newValue));
            window.dispatchEvent(new CustomEvent("local-storage-change", { detail: { key, value: newValue } }));
        } catch {}
        setValue(newValue);
    };

    useEffect(() => {
        const handler = (e) => {
            if (e.detail.key === key) setValue(e.detail.value);
        };
        window.addEventListener("local-storage-change", handler);
        return () => window.removeEventListener("local-storage-change", handler);
    }, [key]);

    return [value, setStoredValue];
};

export default useLocalStorage;
