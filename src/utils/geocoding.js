const ENDPOINT = "https://nominatim.openstreetmap.org/search";

// Nominatim usage policy allows ~1 request/second — space out fallback attempts
const RATE_LIMIT_DELAY = 1100;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const queryNominatim = async (query) => {
    const response = await fetch(`${ENDPOINT}?${query}&format=json&limit=1`, {
        headers: { "Accept-Language": "en" },
    });

    if (!response.ok) {
        throw new Error(`Geocoding request failed with status ${response.status}`);
    }

    const data = await response.json();
    return Array.isArray(data) && data.length ? data[0] : null;
};

/**
 * Geocodes an address via OpenStreetMap Nominatim.
 * Tries progressively broader queries until one returns a result, since
 * Indian street-level data is sparse in OSM.
 *
 * Returns { latitude, longitude, precision } or null.
 * precision: "address" | "area" | "pincode" | "city" — how specific the match was.
 */
export const getCoordinatesFromAddress = async ({ street, area, city, state, pincode }) => {
    const addr = {
        street: street?.trim(),
        area: area?.trim(),
        city: city?.trim(),
        state: state?.trim(),
        pincode: pincode?.trim(),
    };

    const freeText = (parts) => `q=${encodeURIComponent([...parts, "India"].filter(Boolean).join(", "))}`;

    const attempts = [
        // Structured search tolerates an unmatched street better than free text
        {
            precision: "address",
            query: new URLSearchParams({
                ...(addr.street && { street: addr.street }),
                ...(addr.area && !addr.street && { street: addr.area }),
                ...(addr.city && { city: addr.city }),
                ...(addr.state && { state: addr.state }),
                ...(addr.pincode && { postalcode: addr.pincode }),
                country: "India",
            }).toString(),
        },
        { precision: "address", query: freeText([addr.street, addr.area, addr.city, addr.state, addr.pincode]) },
        { precision: "area",    query: freeText([addr.area, addr.city, addr.state, addr.pincode]) },
        { precision: "pincode", query: freeText([addr.pincode]) },
        { precision: "city",    query: freeText([addr.city, addr.state]) },
    ];

    try {
        for (let i = 0; i < attempts.length; i++) {
            if (i > 0) await sleep(RATE_LIMIT_DELAY);
            const hit = await queryNominatim(attempts[i].query);
            if (hit) {
                return {
                    latitude: parseFloat(hit.lat),
                    longitude: parseFloat(hit.lon),
                    precision: attempts[i].precision,
                };
            }
        }
        return null;
    } catch (error) {
        console.error("Geocoding error:", error);
        return null;
    }
};
