export const getCoordinatesFromAddress = async ({ street, area, city, state, pincode }) => {
    const fullAddress = [street, area, city, state, pincode, "India"]
        .filter(Boolean)
        .join(", ");

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(fullAddress)}&format=json&limit=1`;

    try {
        const response = await fetch(url, {
            headers: { "Accept-Language": "en" },
        });

        if (!response.ok) {
            throw new Error(`Geocoding request failed with status ${response.status}`);
        }

        const data = await response.json();

        if (!data || data.length === 0) {
            return null;
        }

        return {
            latitude: parseFloat(data[0].lat),
            longitude: parseFloat(data[0].lon),
        };
    } catch (error) {
        console.error("Geocoding error:", error);
        return null;
    }
};
