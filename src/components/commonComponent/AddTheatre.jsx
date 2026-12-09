import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdLocationOn, MdClose } from "react-icons/md";
import { State, City } from "country-state-city";
import { commonApi } from "../../common/instance";
import { getRole } from "../../common/getRole";
import { getCoordinatesFromAddress } from "../../utils/geocoding";
import Title from "./Title";
import Dropdown from "./Dropdown";

const FACILITY_OPTIONS = [
  "Parking",
  "Food Court",
  "Dolby Atmos",
  "IMAX",
  "Recliner Seats",
  "Wheelchair Access",
];

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Pending", value: "PENDING" },
  { label: "Inactive", value: "INACTIVE" },
];

// ---- Data from the npm package (computed once) ----
const INDIA_STATES = State.getStatesOfCountry("IN");
const STATE_NAMES = INDIA_STATES.map((s) => s.name);
const ALL_INDIA_CITIES = City.getCitiesOfCountry("IN") || [];
const ALL_CITY_NAMES = [...new Set(ALL_INDIA_CITIES.map((c) => c.name))].sort();

// ---- Small autocomplete input ----
const AutoComplete = ({ id, name, value, options, placeholder, className, onChange, onSelect }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const q = value.trim().toLowerCase();
  const suggestions = q
    ? [
      ...options.filter((o) => o.toLowerCase().startsWith(q)),
      ...options.filter((o) => !o.toLowerCase().startsWith(q) && o.toLowerCase().includes(q)),
    ]
      .filter((o) => o.toLowerCase() !== q)
      .slice(0, 8)
    : [];

  const pick = (option) => {
    onChange({ target: { name, value: option } });
    if (onSelect) onSelect(option);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <input
        id={id}
        name={name}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        required
        className={className}
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 left-0 right-0 mt-1 max-h-52 overflow-y-auto m-0 p-1 list-none rounded-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] shadow-lg">
          {suggestions.map((option) => (
            <li
              key={option}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(option);
              }}
              className="px-3 py-2 text-sm rounded-md cursor-pointer text-[var(--color-text)] hover:bg-[var(--color-primary)] hover:text-white"
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const AddTheatre = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    theatreName: "",
    description: "",
    street: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    latitude: "",
    longitude: "",
  });
  const [facilities, setFacilities] = useState([]);
  const [images, setImages] = useState([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [owners, setOwners] = useState([]);
  const [ownerId, setOwnerId] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const isSuperAdmin = getRole() === "SUPER_ADMIN";
  const lastFetchedAddress = useRef("");

  // image preview urls
  const previews = useMemo(() => images.map((f) => URL.createObjectURL(f)), [images]);
  useEffect(() => {
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [previews]);

  // SUPER_ADMIN must pick which theatre owner this theatre belongs to
  useEffect(() => {
    if (!isSuperAdmin) return;
    commonApi({ endpoint: "user/theatreOwners" })
      .then((res) => setOwners(res?.data?.data || []))
      .catch(() => setOwners([]));
  }, [isSuperAdmin]);

  // city suggestions narrow to the selected state if it matches exactly
  const cityOptions = useMemo(() => {
    const matchedState = INDIA_STATES.find(
      (s) => s.name.toLowerCase() === form.state.trim().toLowerCase()
    );
    if (!matchedState) return ALL_CITY_NAMES;
    const cities = City.getCitiesOfState("IN", matchedState.isoCode) || [];
    return [...new Set(cities.map((c) => c.name))].sort();
  }, [form.state]);

  // auto geocode
  useEffect(() => {
    const { street, area, city, state, pincode } = form;
    const required = [street, area, city, state, pincode];

    if (required.some((field) => !field.trim())) return;

    const addressKey = required.map((field) => field.trim()).join("|");
    if (addressKey === lastFetchedAddress.current) return;

    const timer = setTimeout(async () => {
      setGeoLoading(true);
      const coords = await getCoordinatesFromAddress({ street, area, city, state, pincode });
      setGeoLoading(false);

      if (coords) {
        lastFetchedAddress.current = addressKey;
        setForm((prev) => ({
          ...prev,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }));
        // toast.success(
        //   coords.precision === "address"
        //     ? "Location detected automatically"
        //     : `Approximate location detected (${coords.precision} level) — verify on map`
        // );
      } else {
        toast.error("Could not detect coordinates for this address");
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [form.street, form.area, form.city, form.state, form.pincode]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // when a city is picked and state is empty, fill the state automatically
  const handleCitySelect = (cityName) => {
    if (form.state.trim()) return;
    const cityObj = ALL_INDIA_CITIES.find((c) => c.name === cityName);
    const stateObj = cityObj && INDIA_STATES.find((s) => s.isoCode === cityObj.stateCode);
    if (stateObj) setForm((prev) => ({ ...prev, state: stateObj.name }));
  };

  const toggleFacility = (facility) => {
    setFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    );
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (facilities.length === 0) {
      toast.error("Select at least one facility");
      return;
    }
    if (images.length === 0) {
      toast.error("Upload at least one image");
      return;
    }
    if (!form.latitude || !form.longitude) {
      toast.error("Location not detected yet — please check the address fields");
      return;
    }
    if (isSuperAdmin && !ownerId) {
      toast.error("Please select a Theatre Owner");
      return;
    }

    const formData = new FormData();
    formData.append("theatreName", form.theatreName);
    formData.append("description", form.description);
    formData.append(
      "address",
      JSON.stringify({
        street: form.street,
        area: form.area,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      })
    );
    formData.append(
      "location",
      JSON.stringify({ latitude: Number(form.latitude), longitude: Number(form.longitude) })
    );
    formData.append("facilities", JSON.stringify(facilities));
    if (isSuperAdmin) {
      formData.append("ownerId", ownerId);
      formData.append("status", status);
    }
    images.forEach((file) => formData.append("images", file));

    setLoading(true);
    try {
      const res = await commonApi({ method: "POST", endpoint: "theatre/add", data: formData });
      if (res.data.success) {
        toast.success("Theatre added successfully");
        window.dispatchEvent(new Event("theatre:updated"));
        navigate(isSuperAdmin ? "/admin/theatres" : "/theatre");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add theatre");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";

  const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

  return (
    <div>
      <Title
        title="add theatre"
        subtitle="Register a new theatre. Fields marked * are required."
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-7xl bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-6 md:p-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {isSuperAdmin && (
            <div >
              <label className={labelClass}>Theatre Owner *</label>
              <Dropdown
                value={ownerId}
                onChange={setOwnerId}
                options={owners.map((o) => ({
                  label: `${o.firstName} ${o.lastName} — ${o.email}`,
                  value: o._id,
                }))}
                placeholder={owners.length ? "Select theatre owner" : "No theatre owners found"}
              />
            </div>
          )}



          <div >
            <label htmlFor="theatreName" className={labelClass}>Theatre Name *</label>
            <input
              id="theatreName"
              name="theatreName"
              type="text"
              placeholder="e.g. CineBook Grand"
              value={form.theatreName}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className={labelClass}>Description *</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              placeholder="Describe the theatre experience..."
              value={form.description}
              onChange={handleChange}
              required
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="street" className={labelClass}>Street *</label>
            <input
              id="street"
              name="street"
              type="text"
              placeholder="Street"
              value={form.street}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="area" className={labelClass}>Area *</label>
            <input
              id="area"
              name="area"
              type="text"
              placeholder="Area / Locality"
              value={form.area}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="city" className={labelClass}>City *</label>
            <AutoComplete
              id="city"
              name="city"
              placeholder="City"
              value={form.city}
              options={cityOptions}
              onChange={handleChange}
              onSelect={handleCitySelect}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="state" className={labelClass}>State *</label>
            <AutoComplete
              id="state"
              name="state"
              placeholder="State"
              value={form.state}
              options={STATE_NAMES}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="pincode" className={labelClass}>Pincode *</label>
            <input
              id="pincode"
              name="pincode"
              type="text"
              placeholder="Pincode"
              value={form.pincode}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          {isSuperAdmin && (
            <div >
              <label className={labelClass}>Status *</label>
              <Dropdown
                value={status}
                onChange={setStatus}
                options={STATUS_OPTIONS}
                placeholder="Select status"
              />
            </div>
          )}

          {geoLoading ? (
            <p className="md:col-span-2 m-0 flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
              <MdLocationOn className="animate-pulse" /> Detecting location from address...
            </p>
          ) : form.latitude && form.longitude ? (
            <p className="md:col-span-2 m-0 flex items-center gap-1.5 text-xs text-[var(--color-success)]">
              <MdLocationOn /> Location detected automatically
            </p>
          ) : null}
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-3 mb-1.5">
            <span className={`${labelClass} mb-0`}>Facilities * <span className="font-normal text-[var(--color-text-muted)]">({facilities.length} selected)</span></span>
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={facilities.length === FACILITY_OPTIONS.length}
                onChange={() => setFacilities(facilities.length === FACILITY_OPTIONS.length ? [] : FACILITY_OPTIONS)}
                className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
              />
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Select All</span>
            </label>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {FACILITY_OPTIONS.map((facility) => {
              const selected = facilities.includes(facility);
              return (
                <button
                  key={facility}
                  type="button"
                  onClick={() => toggleFacility(facility)}
                  className={`px-4 py-2 rounded-full border text-sm font-medium cursor-pointer transition-all duration-200 ${selected
                      ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                      : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-text)]"
                    }`}
                >
                  {facility}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <label htmlFor="images" className={labelClass}>Theatre Images * (max 5)</label>
          <input
            id="images"
            type="file"
            accept="image/*"
            multiple
            onChange={handleImages}
            className="w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-dashed border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] cursor-pointer file:mr-4 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-[var(--color-card-bg)] file:text-[var(--color-text)] file:cursor-pointer"
          />
          {images.length > 0 && (
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              {images.length} image{images.length > 1 ? "s" : ""} selected
            </p>
          )}

          {previews.length > 0 && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {previews.map((src, i) => (
                <div
                  key={src}
                  className="relative aspect-video rounded-lg overflow-hidden border border-[var(--color-border)]"
                >
                  <img
                    src={src}
                    alt={`Theatre preview ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    aria-label="Remove image"
                    className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full border-0 bg-black/70 text-white text-xs cursor-pointer hover:bg-red-600"
                  >
                    <MdClose />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full md:w-auto px-8 py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all duration-200 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Adding..." : "Add Theatre"}
        </button>
      </form>
    </div>
  );
};

export default AddTheatre;