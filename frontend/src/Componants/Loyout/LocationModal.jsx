
import { useEffect, useRef, useState } from "react";
import { Modal } from "bootstrap";
import axios from "axios";
import "./LocationModal.css";
import {
    MapPin,
    X,
    Building2,
    House,
    AlertCircle,
    ArrowRight,
    ShieldCheck,
    Building2Icon
} from "lucide-react";
const API_URL = import.meta.env.VITE_SERVER;

const popularCities = [
    "Hatta",
    "Damoh",
    "Bhopal",
    "Indore",
    "Delhi",
];

const LocationModal = () => {
    const modalRef = useRef(null);

    const [city, setCity] = useState("");
    const [address, setAddress] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    // FIRST VISIT CHECK + LOAD SAVED LOCATION
    useEffect(() => {
        const savedLocation = localStorage.getItem("customerLocation");

        if (savedLocation) {
            try {
                const location = JSON.parse(savedLocation);
                setCity(location.city || "");
                setAddress(location.address || "");
            } catch {
                localStorage.removeItem("customerLocation");
            }
        }

        if (!savedLocation && modalRef.current) {
            const modal = Modal.getOrCreateInstance(
                modalRef.current,
                {
                    backdrop: "static",
                    keyboard: false,
                }
            );

            modal.show();
        }
    }, []);

    // SELECT POPULAR CITY
    const handleCitySelect = (selectedCity) => {
        setCity(selectedCity);
        setError("");
    };

    // SAVE LOCATION IN DATABASE + LOCALSTORAGE
    const handleConfirmLocation = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
        setError("Please enter your city.");
        return;
    }

    if (!address.trim()) {
        setError("Please enter your full address.");
        return;
    }

    try {
        setSaving(true);
        setError("");

        const locationData = {
            city: city.trim(),
            address: address.trim(),
        };

        // CHECK EXISTING LOCATION
        const savedLocation = localStorage.getItem("customerLocation");

        let response;

        if (savedLocation) {
            
            // UPDATE EXISTING LOCATION
            response = await axios.put(
                `${API_URL}/api/v1/visit-cities/${JSON.parse(savedLocation)._id}`,
                {city: locationData.city, address: locationData.address}
            );
        } else {
            // CREATE NEW LOCATION
            response = await axios.post(
                `${API_URL}/api/v1/visit-cities`,
                {city: locationData.city, address: locationData.address}
            );
        }

        if (!response.data.success) {
            throw new Error("Unable to save location.");
        }

        // UPDATE LOCALSTORAGE
        localStorage.setItem(
            "customerLocation",
            JSON.stringify(response.data.data)
        );

        // NOTIFY OTHER COMPONENTS
        window.dispatchEvent(
            new CustomEvent("customerLocationUpdated", {
                detail: locationData,
            })
        );

        // CLOSE MODAL
        if (modalRef.current) {
            Modal.getOrCreateInstance(modalRef.current).hide();
        }

    } catch (error) {
        console.error("Location save error:", error);

        setError(
            error.response?.data?.message ||
            "Something went wrong. Please try again."
        );
    } finally {
        setSaving(false);
    }
};

    return (
        <div
            className="modal fade"
            id="locationModal"
            ref={modalRef}
            tabIndex={-1}
            aria-labelledby="locationModalLabel"
            aria-hidden="true"
            data-bs-backdrop="static"
            data-bs-keyboard="false"
        >
            <div className="modal-dialog modal-dialog-centered location-dialog">
                <div className="modal-content location-modal">

                    {/* HEADER */}
                    {/* HEADER */}
                    <div className="modal-header location-header">
                        <div className="location-heading">
                            <div className="location-icon">
                                <MapPin  size={24} />
                            </div>

                            <div>
                                <span className="modal-kicker">
                                    YOUR LOCATION
                                </span>

                                <h2
                                    className="modal-title"
                                    id="locationModalLabel"
                                >
                                    Where do you need service?
                                </h2>

                                <p className="location-subtitle">
                                    Enter your location to discover services
                                    available near you.
                                </p>
                            </div>
                        </div>

                        {/* CLOSE BUTTON */}
                        <button
                            type="button"
                            className="location-close-btn"
                            data-bs-dismiss="modal"
                            aria-label="Close"
                        >
                            <X  size={24} />
                        </button>
                    </div>
                    <form onSubmit={handleConfirmLocation}>
                        <div className="modal-body location-body">

                            {/* CITY */}
                            <div className="location-field">
                                <label className="form-label">
                                    City
                                    <span className="required-star">*</span>
                                </label>

                                <div className="location-input-wrapper">
                                    <Building2Icon  size={24} />

                                    <input
                                        type="text"
                                        className="location-input"
                                        placeholder="Enter your city"
                                        value={city}
                                        maxLength={100}
                                        onChange={(e) => {
                                            setCity(e.target.value);
                                            setError("");
                                        }}
                                    />
                                </div>

                                <div className="popular-cities">
                                    <span className="popular-label">
                                        Popular:
                                    </span>

                                    {popularCities.map((item) => (
                                        <button
                                            type="button"
                                            key={item}
                                            className={
                                                city.trim().toLowerCase() ===
                                                    item.toLowerCase()
                                                    ? "city-chip active"
                                                    : "city-chip"
                                            }
                                            onClick={() =>
                                                handleCitySelect(item)
                                            }
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* ADDRESS */}
                            <div className="location-field address-field">
                                <label className="form-label">
                                    Full Address
                                    <span className="required-star">*</span>
                                </label>

                                <div className="location-input-wrapper address-wrapper">
                                    <House  size={24} />

                                    <textarea
                                        className="location-input"
                                        rows="3"
                                        placeholder="House no., street, area, landmark..."
                                        value={address}
                                        maxLength={500}
                                        onChange={(e) => {
                                            setAddress(e.target.value);
                                            setError("");
                                        }}
                                    />
                                </div>

                                <small className="address-hint">
                                    Add your complete address so we can
                                    identify your service location.
                                </small>
                            </div>

                            {/* ERROR */}
                            {error && (
                                <div className="location-error">
                                    <AlertCircle size={18} />
                                    {error}
                                </div>
                            )}

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                className="location-confirm-btn"
                                disabled={saving}
                            >
                                {saving ? (
                                    <span key="saving" className="d-inline-flex align-items-center gap-2">
                                        <span className="spinner-border spinner-border-sm"></span>
                                        <span>Saving Location...</span>
                                    </span>
                                ) : (
                                    <span key="idle" className="d-inline-flex align-items-center gap-2">
                                        <span>Confirm Location</span>
                                        <ArrowRight size={18} />
                                    </span>
                                )}
                            </button>

                            <p className="location-footer-note">
                                <ShieldCheck size={16} />
                                Your location helps us show relevant services.
                            </p>

                        </div>
                    </form>

                </div>
            </div>
        </div>
    );
};

export default LocationModal;
