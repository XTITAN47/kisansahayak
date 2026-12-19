import { useState } from "react";
import { FaLocationArrow } from "react-icons/fa";
import axiosInstance from "../utils/axiosConfig";
import { apiErrorMessage } from "../utils/format";

const GEO_ERRORS = {
  1: "Location access was denied. Allow it in your browser settings, or type your address.",
  2: "Location is unavailable. Check that GPS is on, or type your address.",
  3: "Location request timed out. Please try again.",
};

/**
 * Button that fills city / state / PIN from the device location
 * (reverse-geocoded by our API). Status is shown inline under the button.
 */
const LocationDetector = ({ onLocationDetected, isLoading = false, className = "" }) => {
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const detectLocation = async () => {
    setError(null);
    setDone(false);
    if (!navigator.geolocation) {
      setError("Your browser does not support location detection.");
      return;
    }
    setDetecting(true);
    try {
      const position = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 300000,
        })
      );
      const { latitude: lat, longitude: lng } = position.coords;
      const { data } = await axiosInstance.post("/api/location/reverse-geocode", { lat, lng });
      if (!data.success) throw new Error(data.message || "Could not find your address");
      onLocationDetected(data.data);
      setDone(true);
    } catch (err) {
      setError(GEO_ERRORS[err.code] || apiErrorMessage(err, "Could not detect your location"));
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={detectLocation}
        disabled={detecting || isLoading}
        className="btn btn-sm bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/50"
      >
        <FaLocationArrow className={detecting ? "animate-pulse" : ""} />
        {detecting ? "Detecting…" : done ? "Detect again" : "Use my location"}
      </button>
      <div aria-live="polite">
        {done && !error && (
          <p className="field-hint text-green-600 animate-fade-in dark:text-green-400">Location filled in. Please check it.</p>
        )}
        {error && <p className="field-error animate-fade-in">{error}</p>}
      </div>
    </div>
  );
};

export default LocationDetector;
