import { createContext, useContext, useState } from "react";

const CityContext = createContext();

export const CityProvider = ({ children }) => {
    const [city, setCity] = useState(() => localStorage.getItem("city") || "Chennai");

    const changeCity = (newCity) => {
        localStorage.setItem("city", newCity);
        setCity(newCity);
    };

    return (
        <CityContext.Provider value={{ city, changeCity }}>
            {children}
        </CityContext.Provider>
    );
};

export const useCity = () => useContext(CityContext);
